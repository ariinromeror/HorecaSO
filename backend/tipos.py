"""
Tipos de entrada compartidos.

Los identificadores llegan como texto y el código los convierte con UUID(...). Declararlos
con estos tipos hace que uno mal escrito dé 422 al entrar en vez de un 500 más adentro.
"""

from typing import Annotated, Any, Optional
from uuid import UUID

from pydantic import AfterValidator, BeforeValidator, Field


def _uuid_normalizado(valor: str) -> str:
    try:
        return str(UUID(valor))
    except ValueError:
        raise ValueError("identificador no válido") from None


def _vacio_a_none(valor: Any) -> Any:
    return None if valor == "" else valor


IdTexto = Annotated[
    str, AfterValidator(_uuid_normalizado), Field(json_schema_extra={"format": "uuid"})
]
# Las pantallas mandan "" cuando no se elige nada en un desplegable.
IdOpcional = Annotated[Optional[IdTexto], BeforeValidator(_vacio_a_none)]
