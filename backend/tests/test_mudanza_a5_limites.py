"""
Mudanza A5 — Freno general por visitante, otro menor para guardar y textos con largo máximo.
"""

import inspect
import typing

import pytest
from pydantic import BaseModel

from main import app
from tests.auth_helpers import auth_headers

GENERAL, GUARDAR = 300, 60


async def test_general_corta_y_avisa_cuanto_esperar(client):
    for i in range(GENERAL):
        assert (await client.get("/")).status_code == 200, i

    r = await client.get("/", headers={"Origin": "http://test"})

    assert r.status_code == 429
    assert "Demasiadas peticiones" in r.json()["detail"]
    assert 1 <= int(r.headers["retry-after"]) <= 60
    assert r.headers.get("access-control-allow-origin") == "http://test"


async def test_guardar_corta_antes_y_deja_seguir_mirando(client, seed):
    cabeceras = auth_headers(seed.a.usuarios["admin"])
    for i in range(GUARDAR):
        r = await client.post("/api/clientes/", json={"nombre": f"c{i}"}, headers=cabeceras)
        assert r.status_code == 201, (i, r.text)

    r = await client.post("/api/clientes/", json={"nombre": "uno más"}, headers=cabeceras)
    assert r.status_code == 429, r.text
    assert (await client.get("/api/clientes/", headers=cabeceras)).status_code == 200


async def test_un_visitante_no_bloquea_a_otro(client):
    for _ in range(GENERAL + 1):
        r = await client.get("/", headers={"X-Forwarded-For": "203.0.113.1"})
    assert r.status_code == 429
    r = await client.get("/", headers={"X-Forwarded-For": "203.0.113.2"})
    assert r.status_code == 200


async def test_permiso_previo_del_navegador_no_gasta(client):
    cabeceras = {"Origin": "http://test", "Access-Control-Request-Method": "POST"}
    for _ in range(GENERAL + 5):
        r = await client.options("/api/clientes/", headers=cabeceras)
    assert r.status_code == 200
    assert (await client.get("/")).status_code == 200


async def test_bloqueado_deja_un_solo_aviso_en_el_registro(client, caplog):
    for _ in range(GENERAL + 30):
        await client.get("/")
    assert len([x for x in caplog.records if x.name == "rate_limit"]) == 1


async def test_un_local_entero_trabajando_no_se_bloquea(client, seed):
    """Un minuto desde una misma casa: cocina y barra (2 consultas cada 5 s), venta en
    directo (3 cada 30 s) y un camarero que apunta 40 platos recargando el ticket."""
    cocina = auth_headers(seed.a.usuarios["cocina"])
    admin = auth_headers(seed.a.usuarios["admin"])
    estados = set()
    for _ in range(2 * 12):
        for ruta in ("/api/kds/comandas", "/api/kds/estadisticas"):
            estados.add((await client.get(ruta, headers=cocina)).status_code)
    for _ in range(2):
        for ruta in ("/api/dashboard/director", "/api/mesas", "/api/tpv/tickets/hoy"):
            estados.add((await client.get(ruta, headers=admin)).status_code)
    for i in range(40):
        r = await client.post("/api/clientes/", json={"nombre": f"c{i}"}, headers=admin)
        estados.add(r.status_code)
        estados.add((await client.get("/api/tpv/tickets/abiertos", headers=admin)).status_code)
    assert estados == {200, 201}


# --- Largo máximo -------------------------------------------------------------

def _modelos_de_entrada() -> set[type[BaseModel]]:
    vistos: set[type[BaseModel]] = set()

    def recorrer(tipo):
        if inspect.isclass(tipo) and issubclass(tipo, BaseModel) and tipo not in vistos:
            vistos.add(tipo)
            for campo in tipo.model_fields.values():
                recorrer(campo.annotation)
        for sub in typing.get_args(tipo):
            recorrer(sub)

    for ruta in app.routes:
        if getattr(ruta, "body_field", None):
            recorrer(ruta.body_field.field_info.annotation)
    return vistos


def _sin_tope(esquema: dict, donde: str) -> list[str]:
    malos: list[str] = []
    alternativas = esquema.get("anyOf", [esquema])
    # Un Decimal admite número o texto con un número: no es texto libre.
    es_numero = any(alt.get("type") == "number" for alt in alternativas)
    for alt in alternativas:
        tipo = alt.get("type")
        if tipo == "string" and not es_numero and not (
            {"maxLength", "format", "enum", "const", "pattern"} & alt.keys()
        ):
            malos.append(donde)
        if tipo == "array":
            if "maxItems" not in alt:
                malos.append(donde + "[] sin máximo de elementos")
            malos += _sin_tope(alt["items"], donde + "[]")
    return malos


def test_todo_texto_que_entra_tiene_largo_maximo():
    modelos = _modelos_de_entrada()
    assert len(modelos) > 40
    malos = []
    for m in modelos:
        for campo, esquema in m.model_json_schema()["properties"].items():
            malos += _sin_tope(esquema, f"{m.__name__}.{campo}")
    assert not malos, sorted(malos)


@pytest.mark.parametrize("campo,largo", [("notas", 2001), ("nombre", 256), ("telefono", 21)])
async def test_texto_demasiado_largo_422(client, seed, campo, largo):
    r = await client.post(
        "/api/clientes/",
        json={"nombre": "Ana", campo: "x" * largo},
        headers=auth_headers(seed.a.usuarios["admin"]),
    )
    assert r.status_code == 422, r.text


async def test_422_da_un_texto_que_las_pantallas_pueden_pintar(client, seed):
    """Las pantallas pintan `detail` tal cual: una lista de objetos las deja en blanco."""
    cab = auth_headers(seed.a.usuarios["admin"])
    largo = await client.post(
        "/api/clientes/", json={"nombre": "Ana", "telefono": "6" * 21}, headers=cab)
    falta = await client.post("/api/clientes/", json={}, headers=cab)
    propio = await client.post(
        "/api/inventario/movimientos", headers=cab,
        json={"articulo_id": seed.a.id, "tipo": "merma", "cantidad": 0})

    assert largo.json()["detail"] == "telefono: máximo 20 caracteres"
    assert falta.json()["detail"] == "nombre: falta este dato"
    assert "cantidad debe ser mayor que 0" in propio.json()["detail"]
    assert "6" * 21 not in largo.text
