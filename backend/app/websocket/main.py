import asyncio
import time
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.services.session_service import session_manager
from data.database import SessionLocal
from data.models import Ranking

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.rooms: dict[str, list[WebSocket]] = {}
        self.tick_tasks: dict[str, asyncio.Task] = {}

    async def connect(self, session_id: str, ws: WebSocket):
        await ws.accept()
        self.rooms.setdefault(session_id, []).append(ws)

    def disconnect(self, session_id: str, ws: WebSocket):
        if session_id in self.rooms and ws in self.rooms[session_id]:
            self.rooms[session_id].remove(ws)

    async def broadcast(self, session_id: str, message: dict):
        dead_connections = []
        for ws in list(self.rooms.get(session_id, [])):
            try:
                await ws.send_json(message)
            except Exception:
                dead_connections.append(ws)

        for ws in dead_connections:
            self.disconnect(session_id, ws)

    async def _tick_loop(self, session_id: str, start_timestamp: float):
        while True:
            elapsed = (time.time() * 1000) - start_timestamp
            await self.broadcast(session_id, {"type": "tick", "elapsed_ms": elapsed})
            await asyncio.sleep(0.1)

    def start_ticking(self, session_id: str, start_timestamp: float):
        self.stop_ticking(session_id)
        self.tick_tasks[session_id] = asyncio.create_task(
            self._tick_loop(session_id, start_timestamp)
        )

    def stop_ticking(self, session_id: str):
        task = self.tick_tasks.pop(session_id, None)
        if task:
            task.cancel()

manager = ConnectionManager()


async def _persist_result(session_id: str, player_id: str, elapsed: float):
    session = session_manager.get(session_id)
    player_name = session.players[player_id].name

    async with SessionLocal() as db:
        db.add(Ranking(session_id=session_id, nome_jogador=player_name, tempo_segundos=elapsed / 1000))
        await db.commit()


async def _end_round(session_id: str):
    manager.stop_ticking(session_id)
    session_manager.end_round(session_id)
    session = session_manager.get(session_id)
    ranking = [
        {"position": i + 1, "name": p.name, "elapsed_ms": p.elapsed_ms}
        for i, p in enumerate(session.ranking())
    ]
    await manager.broadcast(session_id, {"type": "round_finished", "ranking": ranking})


@router.websocket("/ws/{session_id}")
async def websocket_endpoint(websocket: WebSocket, session_id: str):
    await manager.connect(session_id, websocket)
    try:
        while True:
            data = await websocket.receive_json()
            msg_type = data.get("type")

            if msg_type == "join":
                session = session_manager.get(session_id)
                if session is None:
                    await websocket.send_json({
                        "type": "error",
                        "message": "Sessão não encontrada. Escaneie o QR Code novamente."
                    })
                    continue
                player = session_manager.add_player(session_id, data["player_id"], data["name"])
                await manager.broadcast(session_id, {
                    "type": "player_joined",
                    "name": player.name,
                    "total_count": len(session.players),
                })

            elif msg_type == "start_round":
                ts = session_manager.start_round(session_id)
                await manager.broadcast(session_id, {"type": "round_started", "start_timestamp": ts})
                manager.start_ticking(session_id, ts)

            elif msg_type == "finish":
                elapsed = session_manager.finish(session_id, data["player_id"])

                session = session_manager.get(session_id)
                finished_count = sum(1 for p in session.players.values() if p.elapsed_ms is not None)
                await manager.broadcast(session_id, {
                    "type": "progress",
                    "finished_count": finished_count,
                    "total_count": len(session.players),
                })

                asyncio.create_task(_persist_result(session_id, data["player_id"], elapsed))

                if session_manager.all_finished(session_id):
                    await _end_round(session_id)

            elif msg_type == "end_round":
                await _end_round(session_id)

    except WebSocketDisconnect:
        manager.disconnect(session_id, websocket)
        manager.stop_ticking(session_id)