import os
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

load_dotenv()

DB_HOST = os.getenv("DB_HOST")
DB_PORT = os.getenv("DB_PORT", "5432")
DB_USER = os.getenv("DB_USER")
DB_PASS = os.getenv("DB_PASS")
DB_NAME = os.getenv("DB_NAME")


def _prepare_asyncpg_url(url: str) -> str:
    url = url.replace("postgresql://", "postgresql+asyncpg://", 1)

    parts = urlsplit(url)
    # remove a query inteira em vez de filtrar item a item
    return urlunsplit((parts.scheme, parts.netloc, parts.path, "", parts.fragment))

_raw_url = os.getenv("DATABASE_URL")
if _raw_url:
    DATABASE_URL = _prepare_asyncpg_url(_raw_url)
else:
    DATABASE_URL = f"postgresql+asyncpg://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

# Neon exige SSL — configuramos aqui, no formato que o asyncpg entende
engine = create_async_engine(
    DATABASE_URL,
    echo=False,
    connect_args={"ssl": "require"},
)

SessionLocal = sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
)

Base = declarative_base()


async def get_db():
    async with SessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()