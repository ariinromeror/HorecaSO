"""
Configuración de la aplicación HorecaSO.
Lee variables de entorno desde .env usando pydantic-settings.
"""

import os
from typing import Literal

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuración cargada desde variables de entorno."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    DATABASE_URL: str
    SECRET_KEY_AUTH: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 720
    ALLOWED_ORIGINS: str = "http://localhost:5173"
    ENVIRONMENT: str = "development"
    GROQ_API_KEY: str = ""
    # Acceso demo de un clic (POST /api/auth/demo/{rol}). Apagado por defecto.
    DEMO_MODE: bool = False
    # Documentación pública (/docs, /redoc, /openapi.json) sin tocar ENVIRONMENT.
    # En development siempre está activa; en producción solo con EXPOSE_DOCS=true.
    EXPOSE_DOCS: bool = False
    # Cabecera de la que sale la dirección del visitante para los límites. Depende de quién
    # esté delante: Render/Railway -> x-forwarded-for; túnel de Cloudflare -> cf-connecting-ip.
    # Con cf-connecting-ip la app no debe ser accesible sin pasar por Cloudflare.
    CLIENT_IP_HEADER: Literal["x-forwarded-for", "cf-connecting-ip"] = "x-forwarded-for"
    APP_NAME: str = "HorecaSO"
    APP_VERSION: str = "1.0.0"

    @field_validator("CLIENT_IP_HEADER", mode="before")
    @classmethod
    def _cabecera_en_minusculas(cls, valor):
        return valor.strip().lower() if isinstance(valor, str) else valor

    @model_validator(mode="after")
    def _groq_key_desde_os(self):
        if not (self.GROQ_API_KEY or "").strip():
            object.__setattr__(
                self,
                "GROQ_API_KEY",
                (os.getenv("GROQ_API_KEY", "") or "").strip(),
            )
        return self

    @property
    def allowed_origins_list(self) -> list[str]:
        """Lista de orígenes permitidos para CORS."""
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]


settings = Settings()
