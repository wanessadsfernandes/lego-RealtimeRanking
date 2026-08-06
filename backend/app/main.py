from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.session import router as session_router 
from app.api.ranking import router as ranking_router
from app.websocket.main import router as websocket_router 

from contextlib import asynccontextmanager
from data.database import engine, Base
from data.models import Ranking

@asynccontextmanager
async def lifespan(app: FastAPI): 
    async with engine.begin() as conn: 
        await conn.run_sync(Base.metadata.create_all)
    print("Tabelas verificadas/criadas com sucesso")
    
    yield 
    
    await engine.dispose()
    print("Conexão com o banco encerrada.")

app = FastAPI(title=settings.app_name, lifespan=lifespan)

@app.get("/")
async def root(): 
    return {"mensagem": "API do Ranking de LEGO está online!"}

app.add_middleware(
    CORSMiddleware, 
    allow_origins=settings.cors_origins, 
    allow_methods=["*"],
    allow_headers=["*"]
)

# Incluindo as rotas
app.include_router(session_router)
app.include_router(websocket_router)
app.include_router(ranking_router)