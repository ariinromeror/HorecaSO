"""
Las pantallas crean y leen sin la barra final (p. ej. POST /api/clientes) y la app
tiene redirect_slashes=False: esas rutas deben existir, con los mismos permisos,
límites y separación entre restaurantes que las de con barra.
"""

import pytest

from tests.auth_helpers import auth_headers

SEMANA = "2026-12-21"

# ruta -> cuerpo que manda la pantalla
CUERPOS = {
    "/api/clientes": {"nombre": "Marta Sin Barra"},
    "/api/reservas": {
        "nombre_cliente": "Marta Sin Barra", "telefono": "600111222", "fecha": "2026-12-24",
        "hora": "21:00", "num_personas": 2, "origen": "telefono", "notas": None,
    },
    "/api/lista-espera": {
        "nombre_cliente": "Marta Sin Barra", "telefono": "600111222", "num_personas": 2,
    },
    "/api/empleados": {"nombre_completo": "Marta Sin Barra", "irpf_porcentaje": 10},
    "/api/cuadrantes": {
        "semana_inicio": SEMANA, "semana_fin": "2026-12-27", "asignaciones": [],
    },
}



@pytest.mark.parametrize("ruta", CUERPOS)
async def test_crear_y_leer_sin_barra(client, seed, ruta):
    cab_a = auth_headers(seed.a.usuarios["admin"])
    cab_b = auth_headers(seed.b.usuarios["admin"])

    r = await client.post(ruta, json=CUERPOS[ruta], headers=cab_a)
    assert r.status_code == 201, r.text
    marca = r.json()["id"]

    r = await client.get(ruta, headers=cab_a)
    assert r.status_code == 200, r.text
    assert marca in r.text

    r = await client.get(ruta, headers=cab_b)
    assert r.status_code == 200, r.text
    assert marca not in r.text
    assert "Marta Sin Barra" not in r.text


@pytest.mark.parametrize("metodo", ["GET", "POST"])
@pytest.mark.parametrize("ruta", CUERPOS)
async def test_sin_sesion_igual_que_con_barra(client, seed, ruta, metodo):
    cuerpo = CUERPOS[ruta] if metodo == "POST" else None

    sin = await client.request(metodo, ruta, json=cuerpo)
    con = await client.request(metodo, ruta + "/", json=cuerpo)

    assert sin.status_code == con.status_code
    assert sin.status_code in (401, 403)


@pytest.mark.parametrize("metodo", ["GET", "POST"])
@pytest.mark.parametrize("ruta", CUERPOS)
async def test_cada_rol_puede_lo_mismo_que_con_barra(client, seed, ruta, metodo):
    cuerpo = CUERPOS[ruta] if metodo == "POST" else None
    for rol in ("camarero", "cocina"):
        cab = auth_headers(seed.a.usuarios[rol])

        sin = await client.request(metodo, ruta, json=cuerpo, headers=cab)
        con = await client.request(metodo, ruta + "/", json=cuerpo, headers=cab)

        assert sin.status_code == con.status_code, (rol, sin.text, con.text)


async def test_cuadrante_sin_barra_no_admite_empleado_de_otro_restaurante(client, seed, db):
    r = await client.post(
        "/api/empleados", json=CUERPOS["/api/empleados"],
        headers=auth_headers(seed.a.usuarios["admin"]),
    )
    assert r.status_code == 201, r.text
    cuerpo = {
        **CUERPOS["/api/cuadrantes"],
        "asignaciones": [{"empleado_id": r.json()["id"], "fecha": SEMANA}],
    }

    r = await client.post(
        "/api/cuadrantes", json=cuerpo, headers=auth_headers(seed.b.usuarios["admin"])
    )

    assert 400 <= r.status_code < 500 and r.status_code != 405, r.text
    assert await db.fetchval("SELECT count(*) FROM cuadrantes") == 0


@pytest.mark.parametrize("ruta", CUERPOS)
async def test_el_limite_de_guardar_tambien_corta_sin_barra(client, seed, ruta):
    cab = auth_headers(seed.a.usuarios["admin"])
    for i in range(60):
        r = await client.post(ruta, json={}, headers=cab)
        assert r.status_code not in (404, 405, 429), (i, r.status_code)

    r = await client.post(ruta, json=CUERPOS[ruta], headers=cab)

    assert r.status_code == 429, r.text


async def test_publicar_otra_vez_la_misma_semana_muestra_lo_ultimo(client, seed):
    cab = auth_headers(seed.a.usuarios["admin"])
    r = await client.post("/api/empleados", json=CUERPOS["/api/empleados"], headers=cab)
    turno = {"empleado_id": r.json()["id"], "fecha": SEMANA}
    for hora in ("07:15", "08:30"):
        cuerpo = {**CUERPOS["/api/cuadrantes"], "asignaciones": [{**turno, "hora_inicio": hora}]}
        r = await client.post("/api/cuadrantes", json=cuerpo, headers=cab)
        assert r.status_code == 201, r.text

    for params in ({"semana_inicio": SEMANA}, {}):
        r = await client.get("/api/cuadrantes", params=params, headers=cab)

        horas = [a["hora_inicio"] for a in r.json()["asignaciones"]]
        assert horas == ["08:30:00"], (params, horas)
