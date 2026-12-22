"""
Mudanza B4 y B5 — La categoría del producto y el cliente de la reserva son del mismo restaurante.
"""

import pytest

from tests.auth_helpers import auth_headers


@pytest.fixture
async def ids(db, seed):
    async def categoria(t):
        return str(await db.fetchval(
            "INSERT INTO categorias_menu (tenant_id, nombre) VALUES ($1, 'Cat') RETURNING id",
            t.id))

    async def cliente(t):
        return str(await db.fetchval(
            "INSERT INTO clientes (tenant_id, nombre) VALUES ($1, 'Cli') RETURNING id",
            t.id))

    return {
        "cat_a": await categoria(seed.a), "cat_b": await categoria(seed.b),
        "cli_a": await cliente(seed.a), "cli_b": await cliente(seed.b),
    }


async def test_crear_producto_con_categoria_ajena_400(client, seed, db, ids):
    cab = auth_headers(seed.a.usuarios["admin"])
    cuerpo = {"nombre": "Croquetas", "precio": 5, "categoria_id": ids["cat_b"]}

    r = await client.post("/api/admin/productos", json=cuerpo, headers=cab)

    assert r.status_code == 400, r.text
    assert await db.fetchval("SELECT count(*) FROM productos WHERE nombre = 'Croquetas'") == 0
    r = await client.post(
        "/api/admin/productos", json={**cuerpo, "categoria_id": ids["cat_a"]}, headers=cab)
    assert r.status_code == 200, r.text


async def test_editar_producto_con_categoria_ajena_400(client, seed, db, ids):
    cab = auth_headers(seed.a.usuarios["admin"])
    pid = (await client.post(
        "/api/admin/productos",
        json={"nombre": "Pan", "precio": 1, "categoria_id": ids["cat_a"]}, headers=cab,
    )).json()["id"]

    r = await client.put(
        f"/api/admin/productos/{pid}", json={"categoria_id": ids["cat_b"]}, headers=cab)

    assert r.status_code == 400, r.text
    assert str(await db.fetchval(
        "SELECT categoria_id FROM productos WHERE id = $1::uuid", pid)) == ids["cat_a"]


async def test_reserva_con_cliente_ajeno_400(client, seed, db, ids):
    cab = auth_headers(seed.a.usuarios["admin"])
    cuerpo = {
        "nombre_cliente": "Ana", "telefono": "600", "fecha": "2026-12-24",
        "hora": "21:00", "num_personas": 2,
    }

    r = await client.post("/api/reservas/", json={**cuerpo, "cliente_id": ids["cli_b"]}, headers=cab)

    assert r.status_code == 400, r.text
    assert await db.fetchval("SELECT count(*) FROM reservas WHERE nombre_cliente = 'Ana'") == 0
    r = await client.post("/api/reservas/", json={**cuerpo, "cliente_id": ids["cli_a"]}, headers=cab)
    assert r.status_code == 201, r.text
