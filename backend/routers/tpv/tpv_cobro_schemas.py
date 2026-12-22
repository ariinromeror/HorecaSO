from decimal import Decimal

from pydantic import BaseModel, Field


class CobrarRequest(BaseModel):
    """Body para cobrar ticket."""

    metodo_pago: str = Field(..., max_length=20)


class AddTicketPagoRequest(BaseModel):
    """Body para registrar un pago parcial (división de cuenta)."""

    importe: Decimal
    metodo_pago: str = Field(..., max_length=20)
