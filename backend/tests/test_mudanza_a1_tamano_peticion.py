"""
Mudanza A1 — Tamaño máximo de petición.
64 KB en general; 11,5 MB en escanear-ia y solo después de comprobar la sesión.
Se rechaza sin leer cuando el tamaño viene declarado y contando bytes cuando no.
"""

import base64

from tests.auth_helpers import auth_headers

KB = 1024
LOGIN = "/api/auth/login"
ESCANEAR = "/api/facturas-proveedor/escanear-ia"
JSON = {"Content-Type": "application/json"}


class Envio:
    """Cuerpo por trozos (sin Content-Length) que cuenta lo que el servidor llega a leer."""

    def __init__(self, total: int, trozo: int = 16 * KB):
        self.total, self.trozo, self.leido = total, trozo, 0

    async def __aiter__(self):
        while self.leido < self.total:
            self.leido += self.trozo
            yield b"a" * self.trozo


async def test_declarado_grande_sin_sesion_413_sin_leer(client):
    envio = Envio(24 * 1024 * KB)
    r = await client.post(
        LOGIN, content=envio, headers={**JSON, "Content-Length": str(envio.total)}
    )
    assert r.status_code == 413, r.text
    assert envio.leido == 0


async def test_sin_declarar_se_corta_al_pasar_de_64_kb(client):
    envio = Envio(5 * 1024 * KB)
    r = await client.post(LOGIN, content=envio, headers=JSON)
    assert r.status_code == 413, r.text
    assert envio.leido <= 64 * KB + 2 * envio.trozo


async def test_content_length_ilegible_400(client):
    r = await client.post(LOGIN, content=b"{}", headers={**JSON, "Content-Length": "abc"})
    assert r.status_code == 400, r.text


async def test_limite_exacto_pasa_y_un_byte_mas_no(client):
    justo = b'{"email":"a@b.com"}'.ljust(64 * KB)
    assert (await client.post(LOGIN, content=justo, headers=JSON)).status_code == 422
    assert (await client.post(LOGIN, content=justo + b" ", headers=JSON)).status_code == 413


async def test_413_lleva_cors_para_que_la_pantalla_lo_vea(client):
    r = await client.post(
        LOGIN, content=b" " * (65 * KB), headers={**JSON, "Origin": "http://test"}
    )
    assert r.status_code == 413
    assert r.headers.get("access-control-allow-origin") == "http://test"


async def test_escaneo_sin_sesion_se_rechaza_sin_leer(client):
    envio = Envio(11 * 1024 * KB)
    r = await client.post(ESCANEAR, content=envio, headers=JSON)
    assert r.status_code == 403, r.text
    assert envio.leido == 0


async def test_escaneo_token_falso_se_rechaza_sin_leer(client):
    envio = Envio(11 * 1024 * KB)
    r = await client.post(
        ESCANEAR, content=envio, headers={**JSON, "Authorization": "Bearer falso"}
    )
    assert r.status_code == 401, r.text
    assert envio.leido == 0


async def test_escaneo_rol_sin_permiso_se_rechaza_sin_leer(client, seed):
    envio = Envio(11 * 1024 * KB)
    r = await client.post(
        ESCANEAR, content=envio,
        headers={**JSON, **auth_headers(seed.a.usuarios["camarero"])},
    )
    assert r.status_code == 403, r.text
    assert envio.leido == 0


async def test_escaneo_con_sesion_admite_foto_de_8_mb(client, seed):
    foto = base64.b64encode(b"\xff\xd8" + b"\0" * (8 * 1024 * KB - 2)).decode()
    r = await client.post(
        ESCANEAR,
        json={"imagen_base64": "data:image/jpeg;base64," + foto},
        headers=auth_headers(seed.a.usuarios["admin"]),
    )
    assert r.status_code == 200, r.text
    assert "GROQ_API_KEY" in r.json()["error"]


async def test_escaneo_con_sesion_se_corta_en_11_5_mb(client, seed):
    envio = Envio(20 * 1024 * KB, trozo=256 * KB)
    r = await client.post(
        ESCANEAR, content=envio,
        headers={**JSON, **auth_headers(seed.a.usuarios["admin"])},
    )
    assert r.status_code == 413, r.text
    assert envio.leido <= 11_500_000 + 2 * envio.trozo


async def test_escaneo_cuerpo_mal_formado_422(client, seed):
    cabeceras = {**JSON, **auth_headers(seed.a.usuarios["admin"])}
    for malo in (b"{no es json", b"", b'{"imagen_base64": 5}', b"[]"):
        r = await client.post(ESCANEAR, content=malo, headers=cabeceras)
        assert r.status_code == 422, (malo, r.text)
        assert isinstance(r.json()["detail"], str)
