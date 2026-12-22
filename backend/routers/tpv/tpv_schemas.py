from pydantic import BaseModel, Field
from tipos import IdTexto


class CreateTicketRequest(BaseModel):
    """Body para crear ticket."""

    mesa_id: IdTexto
    outlet_id: IdTexto


class AddLineaRequest(BaseModel):
    """Body para añadir línea."""

    producto_id: IdTexto
    cantidad: int = Field(..., gt=0, le=999)
    nota: str | None = Field(None, max_length=500)


class PatchLineaNotaRequest(BaseModel):
    """Actualiza nota de cocina/barra en una línea."""

    nota: str | None = Field(None, max_length=500)