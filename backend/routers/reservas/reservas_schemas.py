from __future__ import annotations

from datetime import date
from typing import Literal, Optional

from pydantic import BaseModel, Field
from tipos import IdOpcional


class CreateReservaBody(BaseModel):
    nombre_cliente: str = Field(..., min_length=1, max_length=255)
    telefono: str = Field(..., min_length=1, max_length=20)
    fecha: date
    hora: str = Field(..., min_length=1, max_length=10)
    num_personas: int = Field(..., ge=1)
    mesa_id: IdOpcional = None
    cliente_id: IdOpcional = None
    email: Optional[str] = Field(None, max_length=255)
    origen: Literal["telefono", "web", "app", "walk_in"] = "telefono"
    notas: Optional[str] = Field(None, max_length=2000)


ESTADOS_RESERVA = frozenset(
    {"pendiente", "confirmada", "sentada", "cancelada", "no_show"}
)


class PatchReservaEstadoBody(BaseModel):
    estado: str = Field(..., max_length=20)


class UpdateReservaBody(BaseModel):
    nombre_cliente: Optional[str] = Field(None, max_length=255)
    telefono: Optional[str] = Field(None, max_length=20)
    fecha: Optional[date] = None
    hora: Optional[str] = Field(None, max_length=10)
    num_personas: Optional[int] = Field(None, ge=1)
    mesa_id: IdOpcional = None
    email: Optional[str] = Field(None, max_length=255)
    notas: Optional[str] = Field(None, max_length=2000)
    origen: Optional[Literal["telefono", "web", "app", "walk_in"]] = None
