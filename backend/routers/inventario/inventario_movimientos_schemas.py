from datetime import date
from decimal import Decimal
from typing import Literal, Optional

from pydantic import BaseModel, Field, model_validator
from tipos import IdTexto


class MovimientoRequest(BaseModel):
    articulo_id: IdTexto
    tipo: Literal["entrada", "salida", "ajuste", "merma"]
    # En "ajuste", cantidad es el stock real contado (se registra la diferencia).
    cantidad: Decimal = Field(ge=0)
    motivo: Optional[str] = Field(None, max_length=500)
    # Solo entrada y ajuste al alza; salidas y mermas se valoran al coste FIFO.
    coste_unitario: Optional[Decimal] = Field(None, ge=0)
    fecha_caducidad: Optional[date] = None
    numero_lote: Optional[str] = Field(None, max_length=50)

    @model_validator(mode="after")
    def cantidad_segun_tipo(self):
        if self.tipo in ("entrada", "salida", "merma") and self.cantidad <= 0:
            raise ValueError("cantidad debe ser mayor que 0 para este tipo")
        return self


class InventarioFisicoItem(BaseModel):
    articulo_id: IdTexto
    cantidad_real: Decimal = Field(..., ge=0)


class InventarioFisicoRequest(BaseModel):
    articulos: list[InventarioFisicoItem] = Field(..., max_length=1000)
