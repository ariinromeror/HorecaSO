"""
Router admin: productos y asignación de alérgenos.
"""

import logging
from decimal import Decimal
from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from auth.dependencies import require_roles
from database import get_db
from services.audit_log import audit_config_change
from tipos import IdOpcional, IdTexto

from .admin_carta_shared import (
    ROLES_ADMIN_CARTA,
    _decimal_respuesta_dinero,
    _normalize_destino_kds,
    _require_tenant_id,
)

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/admin",
    tags=["Admin Carta"],
    responses={
        401: {"description": "No autorizado"},
        403: {"description": "Prohibido"},
    },
)


class CreateProductoRequest(BaseModel):
    nombre: str = Field(..., max_length=255)
    descripcion: str | None = Field(None, max_length=2000)
    precio: Decimal
    iva_porcentaje: Decimal = Decimal("10")
    categoria_id: IdTexto
    es_bebida: bool = False
    tiene_receta: bool = False
    disponible_delivery: bool = True
    tiempo_preparacion: int = 0
    destino_kds: Literal["cocina", "barra", "ninguno"] | None = None


class UpdateProductoRequest(BaseModel):
    nombre: str | None = Field(None, max_length=255)
    descripcion: str | None = Field(None, max_length=2000)
    precio: Decimal | None = None
    iva_porcentaje: Decimal | None = None
    categoria_id: IdOpcional = None
    es_bebida: bool | None = None
    tiene_receta: bool | None = None
    disponible_delivery: bool | None = None
    tiempo_preparacion: int | None = None
    activo: bool | None = None
    destino_kds: Literal["cocina", "barra", "ninguno"] | None = None


class AlergenosRequest(BaseModel):
    alergeno_ids: list[int] = Field(..., max_length=50)


async def _require_categoria_del_tenant(conn, categoria_id: str, tenant_id: str) -> UUID:
    cid = UUID(categoria_id)
    ok = await conn.fetchval(
        "SELECT 1 FROM categorias_menu WHERE id = $1 AND tenant_id = $2",
        cid,
        UUID(tenant_id),
    )
    if not ok:
        raise HTTPException(status_code=400, detail="Categoría no válida para este local")
    return cid


def _producto_row_to_dict(r) -> dict:
    return {
        "id": str(r["id"]),
        "tenant_id": str(r["tenant_id"]),
        "categoria_id": str(r["categoria_id"]) if r.get("categoria_id") else None,
        "nombre": r["nombre"],
        "descripcion": r["descripcion"],
        "precio": _decimal_respuesta_dinero(r.get("precio")),
        "iva_porcentaje": _decimal_respuesta_dinero(r.get("iva_porcentaje")),
        "tiene_receta": r.get("tiene_receta") or False,
        "activo": r.get("activo") if r.get("activo") is not None else True,
        "imagen_url": r.get("imagen_url"),
        "es_bebida": r.get("es_bebida") or False,
        "es_menu": r.get("es_menu") or False,
        "disponible_delivery": r.get("disponible_delivery")
        if r.get("disponible_delivery") is not None
        else True,
        "tiempo_preparacion": r.get("tiempo_preparacion") or 0,
        "destino_kds": r.get("destino_kds") or "cocina",
    }


@router.get("/productos")
async def list_productos(
    current_user: dict = Depends(require_roles(ROLES_ADMIN_CARTA)),
):
    """Lista productos del tenant."""
    try:
        async with get_db() as conn:
            tenant_id = await _require_tenant_id(conn, current_user["sub"])

            rows = await conn.fetch(
                """
                SELECT p.*, c.nombre as categoria_nombre
                FROM productos p
                LEFT JOIN categorias_menu c ON p.categoria_id = c.id
                WHERE p.tenant_id = $1
                ORDER BY c.orden, p.nombre
                """,
                UUID(tenant_id),
            )

        return [
            {
                "id": str(r["id"]),
                "tenant_id": str(r["tenant_id"]),
                "categoria_id": str(r["categoria_id"]) if r.get("categoria_id") else None,
                "nombre": r["nombre"],
                "descripcion": r["descripcion"],
                "precio": _decimal_respuesta_dinero(r.get("precio")),
                "iva_porcentaje": _decimal_respuesta_dinero(r.get("iva_porcentaje")),
                "tiene_receta": r.get("tiene_receta") or False,
                "activo": r.get("activo") if r.get("activo") is not None else True,
                "imagen_url": r.get("imagen_url"),
                "es_bebida": r.get("es_bebida") or False,
                "es_menu": r.get("es_menu") or False,
                "disponible_delivery": r.get("disponible_delivery")
                if r.get("disponible_delivery") is not None
                else True,
                "tiempo_preparacion": r.get("tiempo_preparacion") or 0,
                "categoria_nombre": r.get("categoria_nombre"),
                "destino_kds": r.get("destino_kds") or "cocina",
            }
            for r in rows
        ]
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Error en list_productos: %s", e)
        raise HTTPException(status_code=500, detail="Error interno")


@router.post("/productos")
async def create_producto(
    body: CreateProductoRequest,
    current_user: dict = Depends(require_roles(ROLES_ADMIN_CARTA)),
):
    """Crear producto."""
    try:
        async with get_db() as conn:
            tenant_id = await _require_tenant_id(conn, current_user["sub"])

            categoria_id = await _require_categoria_del_tenant(
                conn, body.categoria_id, tenant_id
            )
            destino = _normalize_destino_kds(
                body.destino_kds,
                body.tiene_receta,
                body.es_bebida,
            )

            row = await conn.fetchrow(
                """
                INSERT INTO productos (
                    tenant_id, categoria_id, nombre, descripcion, precio,
                    iva_porcentaje, es_bebida, tiene_receta, disponible_delivery,
                    tiempo_preparacion, destino_kds
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
                RETURNING *
                """,
                UUID(tenant_id),
                categoria_id,
                body.nombre,
                body.descripcion,
                body.precio,
                body.iva_porcentaje,
                body.es_bebida,
                body.tiene_receta,
                body.disponible_delivery,
                body.tiempo_preparacion,
                destino,
            )
            await audit_config_change(
                conn,
                tenant_id=tenant_id,
                usuario_id=current_user.get("sub"),
                modulo="carta",
                accion="create_producto",
                tabla="productos",
                operacion="INSERT",
                registro_id=row["id"],
                detalle={
                    "id": str(row["id"]),
                    "nombre": row["nombre"],
                    "precio": str(row.get("precio")),
                },
            )

        return _producto_row_to_dict(row)
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Error en create_producto: %s", e)
        raise HTTPException(status_code=500, detail="Error interno")


@router.put("/productos/{id}")
async def update_producto(
    id: UUID,
    body: UpdateProductoRequest,
    current_user: dict = Depends(require_roles(ROLES_ADMIN_CARTA)),
):
    """Editar producto."""
    try:
        async with get_db() as conn:
            tenant_id = await _require_tenant_id(conn, current_user["sub"])

            args: list = []
            updates: list[str] = []
            if body.nombre is not None:
                args.append(body.nombre)
                updates.append("nombre = $" + str(len(args)))
            if body.descripcion is not None:
                args.append(body.descripcion)
                updates.append("descripcion = $" + str(len(args)))
            if body.precio is not None:
                args.append(body.precio)
                updates.append("precio = $" + str(len(args)))
            if body.iva_porcentaje is not None:
                args.append(body.iva_porcentaje)
                updates.append("iva_porcentaje = $" + str(len(args)))
            if body.categoria_id is not None:
                args.append(
                    await _require_categoria_del_tenant(conn, body.categoria_id, tenant_id)
                )
                updates.append("categoria_id = $" + str(len(args)))
            if body.es_bebida is not None:
                args.append(body.es_bebida)
                updates.append("es_bebida = $" + str(len(args)))
            if body.tiene_receta is not None:
                args.append(body.tiene_receta)
                updates.append("tiene_receta = $" + str(len(args)))
            if body.disponible_delivery is not None:
                args.append(body.disponible_delivery)
                updates.append("disponible_delivery = $" + str(len(args)))
            if body.tiempo_preparacion is not None:
                args.append(body.tiempo_preparacion)
                updates.append("tiempo_preparacion = $" + str(len(args)))
            if body.destino_kds is not None:
                args.append(body.destino_kds)
                updates.append("destino_kds = $" + str(len(args)))
            if body.activo is not None:
                args.append(body.activo)
                updates.append("activo = $" + str(len(args)))

            if not updates:
                raise HTTPException(status_code=400, detail="Nada que actualizar")

            args.append(id)
            args.append(UUID(tenant_id))
            ph_id = len(args) - 1
            ph_tenant = len(args)
            sql = (
                "UPDATE productos SET "
                + ", ".join(updates)
                + " WHERE id = $"
                + str(ph_id)
                + " AND tenant_id = $"
                + str(ph_tenant)
                + " RETURNING *"
            )
            row = await conn.fetchrow(sql, *args)

            if row:
                await audit_config_change(
                    conn,
                    tenant_id=tenant_id,
                    usuario_id=current_user.get("sub"),
                    modulo="carta",
                    accion="update_producto",
                    tabla="productos",
                    operacion="UPDATE",
                    registro_id=id,
                    detalle={
                        "id": str(id),
                        "nombre": row.get("nombre"),
                        "activo": row.get("activo"),
                        "precio": str(row.get("precio")),
                    },
                )

        if not row:
            raise HTTPException(status_code=404, detail="Producto no encontrado")
        return _producto_row_to_dict(row)
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Error en update_producto: %s", e)
        raise HTTPException(status_code=500, detail="Error interno")


@router.delete("/productos/{id}")
async def delete_producto(
    id: UUID,
    current_user: dict = Depends(require_roles(ROLES_ADMIN_CARTA)),
):
    """Desactivar producto."""
    try:
        async with get_db() as conn:
            tenant_id = await _require_tenant_id(conn, current_user["sub"])

            row = await conn.fetchrow(
                """
                UPDATE productos SET activo = false
                WHERE id = $1 AND tenant_id = $2
                RETURNING *
                """,
                id,
                UUID(tenant_id),
            )
            if row:
                await audit_config_change(
                    conn,
                    tenant_id=tenant_id,
                    usuario_id=current_user.get("sub"),
                    modulo="carta",
                    accion="delete_producto",
                    tabla="productos",
                    operacion="UPDATE",
                    registro_id=id,
                    detalle={
                        "id": str(id),
                        "nombre": row.get("nombre"),
                        "activo": False,
                    },
                )

        if not row:
            raise HTTPException(status_code=404, detail="Producto no encontrado")
        return {"deleted": True}
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Error en delete_producto: %s", e)
        raise HTTPException(status_code=500, detail="Error interno")


@router.post("/productos/{id}/alergenos")
async def asignar_alergenos(
    id: UUID,
    body: AlergenosRequest,
    current_user: dict = Depends(require_roles(ROLES_ADMIN_CARTA)),
):
    """Asignar alérgenos a producto."""
    try:
        async with get_db() as conn:
            tenant_id = await _require_tenant_id(conn, current_user["sub"])

            prod = await conn.fetchrow(
                "SELECT id FROM productos WHERE id = $1 AND tenant_id = $2",
                id,
                UUID(tenant_id),
            )
            if not prod:
                raise HTTPException(status_code=404, detail="Producto no encontrado")

            await conn.execute(
                "DELETE FROM producto_alergenos WHERE producto_id = $1",
                id,
            )
            for aid in body.alergeno_ids:
                await conn.execute(
                    """
                    INSERT INTO producto_alergenos (producto_id, alergeno_id)
                    VALUES ($1, $2)
                    """,
                    id,
                    aid,
                )

        return {"alergenos_asignados": body.alergeno_ids}
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Error en asignar_alergenos: %s", e)
        raise HTTPException(status_code=500, detail="Error interno")
