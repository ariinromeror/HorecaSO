"""
Mudanza A6 — De qué cabecera sale la dirección del visitante (CLIENT_IP_HEADER).
Render: última de X-Forwarded-For. Servidor de casa: CF-Connecting-IP.
"""

import pytest
from pydantic import ValidationError
from starlette.requests import Request

from config import Settings, settings
from rate_limit import client_ip


def _ip(cabeceras: dict, socket: str = "172.20.0.5") -> str:
    return client_ip(Request({
        "type": "http",
        "client": (socket, 1234),
        "headers": [(k.lower().encode(), v.encode()) for k, v in cabeceras.items()],
    }))


@pytest.fixture
def cloudflare(monkeypatch):
    monkeypatch.setattr(settings, "CLIENT_IP_HEADER", "cf-connecting-ip")


def test_por_defecto_sigue_como_en_render():
    assert Settings.model_fields["CLIENT_IP_HEADER"].default == "x-forwarded-for"
    assert _ip({"X-Forwarded-For": "10.0.0.1, 203.0.113.9"}) == "203.0.113.9"


def test_por_defecto_no_se_fia_de_la_cabecera_de_cloudflare():
    cab = {"CF-Connecting-IP": "1.1.1.1", "X-Forwarded-For": "203.0.113.9"}
    assert _ip(cab) == "203.0.113.9"


def test_con_cloudflare_usa_su_cabecera(cloudflare):
    cab = {"CF-Connecting-IP": "203.0.113.7", "X-Forwarded-For": "1.1.1.1"}
    assert _ip(cab) == "203.0.113.7"


def test_con_cloudflare_quien_llega_sin_pasar_por_el_no_elige_direccion(cloudflare):
    assert _ip({"X-Forwarded-For": "1.1.1.1"}) == "172.20.0.5"


def test_direccion_ilegible_usa_la_conexion(cloudflare):
    assert _ip({"CF-Connecting-IP": "no-es-una-ip"}) == "172.20.0.5"


def test_ipv6_de_una_misma_casa_cuenta_como_una(cloudflare):
    a = _ip({"CF-Connecting-IP": "2001:db8:1:2::1"})
    assert a == _ip({"CF-Connecting-IP": "2001:db8:1:2:ffff:ffff:ffff:ffff"})
    assert a != _ip({"CF-Connecting-IP": "2001:db8:1:3::1"})


def test_ipv4_escrita_como_ipv6_es_la_misma(cloudflare):
    assert _ip({"CF-Connecting-IP": "::ffff:203.0.113.7"}) == "203.0.113.7"


def test_cabecera_desconocida_no_arranca():
    with pytest.raises(ValidationError):
        Settings(CLIENT_IP_HEADER="x-inventada")


async def test_limite_demo_con_ipv6_rotando_en_la_misma_casa(client, cloudflare):
    for i in range(20):
        await client.post(
            "/api/auth/demo/admin", headers={"CF-Connecting-IP": f"2001:db8:1:2::{i + 1:x}"}
        )
    r = await client.post(
        "/api/auth/demo/admin", headers={"CF-Connecting-IP": "2001:db8:1:2::ffff"}
    )
    assert r.status_code == 429, r.text
