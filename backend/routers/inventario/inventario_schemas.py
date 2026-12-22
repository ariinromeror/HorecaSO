from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, Field


class CreateArticuloRequest(BaseModel):
    nombre: str = Field(..., max_length=255)
    sku: Optional[str] = Field(None, max_length=100)
    unidad_medida: str = Field(..., max_length=20)
    stock_minimo: Optional[Decimal] = None
    stock_maximo: Optional[Decimal] = None
    coste_unitario: Optional[Decimal] = None
    categoria_almacen: Optional[str] = Field(None, max_length=100)


class UpdateArticuloRequest(BaseModel):
    nombre: Optional[str] = Field(None, max_length=255)
    sku: Optional[str] = Field(None, max_length=100)
    unidad_medida: Optional[str] = Field(None, max_length=20)
    stock_minimo: Optional[Decimal] = None
    stock_maximo: Optional[Decimal] = None
    coste_unitario: Optional[Decimal] = None
    categoria_almacen: Optional[str] = Field(None, max_length=100)
