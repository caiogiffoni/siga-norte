from pydantic import ConfigDict
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    model_config = ConfigDict(env_file=".env")

    database_url: str = "postgresql+asyncpg://siga_norte:siga_norte@localhost:5432/siga_norte"
    secret_key: str = "change-me"
    access_token_expire_minutes: int = 60 * 24  # 1 day
    cors_origins: str = "http://localhost:3000"

    s3_endpoint: str | None = None
    s3_bucket: str = "siga-norte"
    s3_access_key: str = ""
    s3_secret_key: str = ""
    s3_region: str = "auto"

    document_ttl_days: int = 365

    admin_email: str = "admin@example.com"
    admin_password: str = "admin123"


settings = Settings()
