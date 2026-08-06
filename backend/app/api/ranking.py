from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from data.database import get_db
from data.models import Ranking

router = APIRouter(prefix="/api/ranking", tags=["ranking"])

@router.get("")
async def listar_ranking(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Ranking).order_by(Ranking.tempo_segundos))
    registros = result.scalars().all()
    return [
        {
            "id": r.id,
            "session_id": r.session_id,
            "nome": r.nome_jogador,
            "tempo_segundos": r.tempo_segundos,
            "criado_em": r.criado_em,
        }
        for r in registros
    ]

@router.get("/top5")
async def top5(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Ranking).order_by(Ranking.tempo_segundos).limit(5)
    )
    registros = result.scalars().all()
    return [
        {
            "position": i + 1,
            "name": r.nome_jogador,
            "elapsed_ms": r.tempo_segundos * 1000,
        }
        for i, r in enumerate(registros)
    ]