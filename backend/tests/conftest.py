import os
import shutil
import tempfile
from contextlib import asynccontextmanager
from pathlib import Path

# Point the app at the test database before anything is imported.
os.environ.setdefault(
    "DATABASE_URL", "postgresql+asyncpg://siga_norte:siga_norte@localhost:5433/siga_norte_test"
)
os.environ.setdefault("SECRET_KEY", "test-secret-key-at-least-32-bytes-long")
os.environ.setdefault("ACCESS_TOKEN_EXPIRE_MINUTES", "60")
os.environ.setdefault("CORS_ORIGINS", "http://localhost:3000")
os.environ.setdefault("ADMIN_EMAIL", "admin@test.com")
os.environ.setdefault("ADMIN_PASSWORD", "admin123")
os.environ.setdefault("DOCUMENT_TTL_DAYS", "365")

# Force local storage for tests; never call S3/R2.
os.environ.setdefault("S3_ENDPOINT", "")
os.environ.setdefault("S3_ACCESS_KEY", "")
os.environ.setdefault("S3_SECRET_KEY", "")

import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app import database as db_module
from app import main as main_module
from app import storage as storage_module
from app.database import Base, get_db
from app.main import app
from app.seed import seed_admin_user

TEST_DATABASE_URL = os.environ["DATABASE_URL"]


@pytest_asyncio.fixture(scope="session", autouse=True, loop_scope="session")
async def test_engine():
    """
    Create a test engine with NullPool so asyncpg connections are not reused
    across event loops. Replace the app's engine and session factory so the
    test database is used everywhere, including the lifespan.
    """
    # Use a temporary directory for file uploads so tests never touch S3/R2
    # and never leave files behind in the repo's uploads folder.
    upload_temp_dir = tempfile.mkdtemp(prefix="siga_norte_test_uploads_")
    original_upload_dir = storage_module.UPLOAD_DIR
    storage_module.UPLOAD_DIR = Path(upload_temp_dir)

    engine = create_async_engine(
        TEST_DATABASE_URL,
        future=True,
        echo=False,
        poolclass=NullPool,
    )
    AsyncTestingSessionLocal = async_sessionmaker(
        engine, expire_on_commit=False, class_=AsyncSession
    )

    # Redirect the app's database module and main module to the test engine.
    db_module.engine = engine
    db_module.AsyncSessionLocal = AsyncTestingSessionLocal
    main_module.engine = engine
    main_module.AsyncSessionLocal = AsyncTestingSessionLocal

    # Disable the real lifespan (it disposes the engine on client teardown).
    @asynccontextmanager
    async def _noop_lifespan(app):
        yield

    main_module.lifespan = _noop_lifespan
    app.router.lifespan_context = _noop_lifespan

    try:
        # Create tables and seed the admin user once for the whole session.
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)

        async with AsyncTestingSessionLocal() as session:
            await seed_admin_user(session)

        yield engine
    finally:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.drop_all)
        await engine.dispose()

        storage_module.UPLOAD_DIR = original_upload_dir
        shutil.rmtree(upload_temp_dir, ignore_errors=True)


@pytest_asyncio.fixture(loop_scope="function")
async def db_session(test_engine):
    """
    Open a connection, start a transaction, and yield a session bound to it.
    The transaction is rolled back after the test so each test starts clean.
    """
    async with test_engine.connect() as connection:
        trans = await connection.begin()
        session = async_sessionmaker(
            test_engine, expire_on_commit=False, class_=AsyncSession
        )(bind=connection)
        yield session
        await session.close()
        await trans.rollback()


@pytest_asyncio.fixture(loop_scope="function")
async def client(db_session: AsyncSession):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()


@pytest_asyncio.fixture(loop_scope="function")
async def admin_token(client: AsyncClient) -> str:
    response = await client.post(
        "/api/auth/login",
        json={"email": os.environ["ADMIN_EMAIL"], "password": os.environ["ADMIN_PASSWORD"]},
    )
    assert response.status_code == 200
    return response.json()["access_token"]
