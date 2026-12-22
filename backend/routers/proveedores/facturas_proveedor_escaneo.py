"""
Facturas proveedor: escaneo IA.
"""

from __future__ import annotations

import asyncio
import logging

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from pydantic import ValidationError

from auth.dependencies import require_roles

from .proveedores_shared import (
    ESCANEO_ERROR_GENERICO,
    ESCANEO_MAX_ARCHIVOS,
    ROLES_ADMIN_ALMACEN,
    EscanearFacturaIARequest,
    _groq_escanear_sync,
    archivos_escaneo,
    validar_escaneo,
)

logger = logging.getLogger(__name__)

router = APIRouter()


async def _leer_peticion(request: Request) -> EscanearFacturaIARequest:
    try:
        return EscanearFacturaIARequest.model_validate_json(await request.body())
    except ValidationError as e:
        raise RequestValidationError(
            [
                {**err, "loc": ("body", *err["loc"])}
                for err in e.errors(include_url=False, include_input=False)
            ]
        ) from None


# El cuerpo (hasta 11,5 MB) no se declara como parámetro a propósito: FastAPI lo leería
# antes de comprobar la sesión. Así primero se resuelve Depends y luego se lee.
@router.post(
    "/facturas-proveedor/escanear-ia",
    openapi_extra={
        "requestBody": {
            "required": True,
            "content": {
                "application/json": {"schema": EscanearFacturaIARequest.model_json_schema()}
            },
        }
    },
)
async def escanear_factura_ia(
    request: Request,
    current_user: dict = Depends(
        require_roles(ROLES_ADMIN_ALMACEN, permitir_demo=False)
    ),
):
    _ = current_user
    body = await _leer_peticion(request)
    try:
        archivos = archivos_escaneo(body)
        if len(archivos) > ESCANEO_MAX_ARCHIVOS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Solo se admite un archivo por petición",
            )
        if not archivos:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Falta la imagen",
            )
        raw_b64, mime = validar_escaneo(archivos[0])
        try:
            return await asyncio.to_thread(_groq_escanear_sync, raw_b64, mime)
        except Exception as e:
            logger.error("Error Groq escanear_factura_ia: %s", e)
            return {"error": ESCANEO_ERROR_GENERICO, "lineas": []}
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Error en escanear_factura_ia: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno",
        )
