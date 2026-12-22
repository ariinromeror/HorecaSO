from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field, model_validator


class CreateProveedorRequest(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=255)
    nif: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=255)
    telefono: Optional[str] = Field(None, max_length=20)
    direccion: Optional[str] = Field(None, max_length=500)
    condiciones_pago: Optional[str] = Field(None, max_length=500)
    dias_entrega: Optional[int] = None


class UpdateProveedorRequest(BaseModel):
    nombre: Optional[str] = Field(None, max_length=255)
    nif: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=255)
    telefono: Optional[str] = Field(None, max_length=20)
    direccion: Optional[str] = Field(None, max_length=500)
    condiciones_pago: Optional[str] = Field(None, max_length=500)
    dias_entrega: Optional[int] = None
    activo: Optional[bool] = None

    @model_validator(mode="after")
    def al_menos_uno(self):
        fields = (
            self.nombre,
            self.nif,
            self.email,
            self.telefono,
            self.direccion,
            self.condiciones_pago,
            self.dias_entrega,
            self.activo,
        )
        if all(v is None for v in fields):
            raise ValueError("Debe enviar al menos un campo para actualizar")
        return self
