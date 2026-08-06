from sqlalchemy import Column, Integer, String, Float, DateTime, func
from data.database import Base

class Ranking(Base):
    __tablename__ = "rankings"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True, nullable=False)
    nome_jogador = Column(String, index=True, nullable=False)
    tempo_segundos = Column(Float, index=True, nullable=False)
    criado_em = Column(DateTime(timezone=True), server_default=func.now())