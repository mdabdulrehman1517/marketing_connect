from functools import lru_cache
from typing import Literal

from cryptography.fernet import Fernet
from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings with persistent credential key enforcement and configurable API versions."""

    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_env: Literal["development", "test", "staging", "production"] = "development"
    app_name: str = "FlipHQ Connectors API"
    app_secret_key: str = Field(default="dev-only-secret-key-at-least-32-chars")

    # Comma-separated URL-safe base64 Fernet keys.
    # Index 0 encrypts new credentials; older keys remain active for seamless rotation decryption.
    # Must be provided via environment/.env — never auto-generated at runtime.
    credentials_master_keys: str = Field(default="")

    # Database & Redis
    database_url: str = (
        "postgresql+psycopg://fliphq_app:fliphq_app_dev@localhost:5432/fliphq"
    )
    database_admin_url: str = (
        "postgresql+psycopg://fliphq_admin:fliphq_admin_dev@localhost:5432/fliphq"
    )
    redis_url: str = "redis://localhost:6379/0"

    # Configurable Provider API Versions
    meta_graph_api_version: str = "v27.0"
    google_ads_api_version: str = "v26"
    linkedin_api_version: str = "202611"
    openai_ads_api_version: str = "v1"
    google_sheets_api_version: str = "v4"

    # Provider Base Hosts
    meta_graph_base_url: str = "https://graph.facebook.com"
    google_ads_base_url: str = "https://googleads.googleapis.com"
    linkedin_api_base_url: str = "https://api.linkedin.com"
    openai_ads_base_url: str = "https://api.ads.openai.com"
    google_sheets_base_url: str = "https://sheets.googleapis.com"

    # Optional OAuth / Developer App Credentials
    meta_app_id: str = ""
    meta_app_secret: str = ""
    google_oauth_client_id: str = ""
    google_oauth_client_secret: str = ""
    google_ads_developer_token: str = ""
    google_sheets_oauth_scopes: str = (
        "https://www.googleapis.com/auth/drive.file,openid,email,profile"
    )
    linkedin_client_id: str = ""
    linkedin_client_secret: str = ""

    @field_validator("meta_graph_api_version")
    @classmethod
    def validate_meta_version(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned.startswith("v"):
            raise ValueError("META_GRAPH_API_VERSION must start with 'v' (e.g., 'v27.0')")
        return cleaned

    @field_validator("google_ads_api_version", "openai_ads_api_version", "google_sheets_api_version")
    @classmethod
    def validate_v_prefixed_version(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned.startswith("v"):
            raise ValueError("API version must start with 'v' (e.g., 'v26', 'v1', 'v4')")
        return cleaned

    @field_validator("linkedin_api_version")
    @classmethod
    def validate_linkedin_version(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) != 6 or not cleaned.isdigit():
            raise ValueError("LINKEDIN_API_VERSION must be YYYYMM format (e.g., '202611')")
        return cleaned

    @model_validator(mode="after")
    def validate_persistent_security_keys(self) -> "Settings":
        raw_keys = [k.strip() for k in self.credentials_master_keys.split(",") if k.strip()]

        if not raw_keys:
            raise ValueError(
                "CREDENTIALS_MASTER_KEYS is required and will never be randomly generated at startup. "
                "Generate a persistent key once with: "
                'python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())" '
                "and store it in your .env file."
            )

        for idx, key_str in enumerate(raw_keys):
            try:
                Fernet(key_str.encode("ascii"))
            except Exception as exc:  # noqa: BLE001
                raise ValueError(
                    f"CREDENTIALS_MASTER_KEYS entry #{idx + 1} is not a valid URL-safe base64 Fernet key."
                ) from exc

        if (
            self.app_env in ("staging", "production")
            and self.app_secret_key == "dev-only-secret-key-at-least-32-chars"
        ):
            raise ValueError("APP_SECRET_KEY must be overridden in staging and production.")

        return self

    def parsed_master_keys(self) -> list[bytes]:
        keys = [
            k.strip().encode("ascii")
            for k in self.credentials_master_keys.split(",")
            if k.strip()
        ]
        if not keys:
            raise ValueError("At least one CREDENTIALS_MASTER_KEYS Fernet key is required")
        return keys


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
