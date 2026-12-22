"""
Mudanza A7 — Lo mal escrito da 404/422, nunca 500.
Mudanza A8 — Salud sin tocar la base (no despierta a Neon).
"""

import uuid

import pytest

import main
from main import app
from tests.auth_helpers import auth_headers

MAL = "no-es-un-id"
BIEN = str(uuid.uuid4())


async def test_carta_publica_404(client):
    assert (await client.get("/api/carta/publica/lo-que-sea")).status_code == 404


@pytest.mark.parametrize("metodo,ruta,cuerpo", [
    ("POST", "/api/tpv/tickets", {"mesa_id": MAL, "outlet_id": BIEN}),
    ("POST", "/api/tpv/tickets", {"mesa_id": BIEN, "outlet_id": MAL}),
    ("POST", "/api/mesas", {"numero": 1, "outlet_id": MAL}),
    ("POST", "/api/admin/productos", {"nombre": "x", "precio": 1, "categoria_id": MAL}),
    ("PUT", f"/api/admin/productos/{BIEN}", {"categoria_id": MAL}),
    ("POST", "/api/reservas/", {
        "nombre_cliente": "x", "telefono": "1", "fecha": "2026-12-24", "hora": "21:00",
        "num_personas": 2, "cliente_id": MAL}),
    ("POST", "/api/empleados/", {"usuario_id": MAL}),
    ("POST", "/api/turnos/fichaje-entrada", {"empleado_id": MAL}),
    ("GET", f"/api/turnos/?empleado_id={MAL}", None),
    ("GET", f"/api/ausencias/?empleado_id={MAL}", None),
    ("GET", f"/api/facturas-proveedor?proveedor_id={MAL}", None),
])
async def test_identificador_mal_escrito_422(client, seed, metodo, ruta, cuerpo):
    r = await client.request(
        metodo, ruta, json=cuerpo, headers=auth_headers(seed.a.usuarios["admin"])
    )
    assert r.status_code == 422, r.text


def test_todo_identificador_se_valida_al_entrar():
    """Ningún parámetro ni campo *_id puede llegar al código como texto libre."""
    spec = app.openapi() if app.openapi_url else None
    if spec is None:
        from fastapi.openapi.utils import get_openapi
        spec = get_openapi(title="t", version="1", routes=app.routes)
    entradas = [
        (f"{m} {ruta} {p['name']}", p["name"], p["schema"])
        for ruta, ms in spec["paths"].items() for m, op in ms.items()
        for p in op.get("parameters", [])
    ]
    respuestas = {"TokenResponse"}
    entradas += [
        (f"{n}.{c}", c, s)
        for n, modelo in spec["components"]["schemas"].items() if n not in respuestas
        for c, s in modelo.get("properties", {}).items()
    ]
    libres = [
        donde for donde, nombre, esquema in entradas
        if nombre == "id" or nombre.endswith("_id")
        for alt in esquema.get("anyOf", [esquema])
        if alt.get("type") == "string" and alt.get("format") != "uuid"
    ]
    assert not libres, libres


async def test_identificador_vacio_opcional_sigue_valiendo(client, seed):
    """Las pantallas mandan '' cuando no se elige nada."""
    cab = auth_headers(seed.a.usuarios["admin"])
    r = await client.post("/api/reservas/", headers=cab, json={
        "nombre_cliente": "Ana", "telefono": "600", "fecha": "2026-12-24", "hora": "21:00",
        "num_personas": 2, "mesa_id": "", "cliente_id": ""})
    assert r.status_code == 201, r.text
    assert (await client.get("/api/turnos/?empleado_id=", headers=cab)).status_code == 200


async def test_salud_no_toca_la_base(client, monkeypatch):
    def prohibido(*a, **k):
        raise AssertionError("la salud ligera no debe abrir la base")

    monkeypatch.setattr(main, "get_db", prohibido)
    r = await client.get("/api/health/live")
    assert (r.status_code, r.json()) == (200, {"status": "ok"})
    # La de siempre sí la comprueba.
    assert (await client.get("/api/health")).status_code == 503
