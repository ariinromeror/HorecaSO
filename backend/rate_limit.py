"""
Rate limiting (SlowAPI) en módulo propio para evitar imports circulares con main.

IP del visitante: la cabecera que diga CLIENT_IP_HEADER (config.py). De X-Forwarded-For
vale solo la última entrada, que la añade el proxy de la plataforma; las de su izquierda
las escribe el cliente. Solo es fiable si a la app no se llega sin pasar por ese proxy.
Las IPv6 se agrupan por /64: una sola casa dispone de todas las de su /64.

Almacenamiento en memoria: con N workers de gunicorn el límite real es N veces
el configurado (cada proceso cuenta por separado).
"""

import logging
import time
from ipaddress import IPv6Address, ip_address, ip_network

from fastapi import HTTPException, Request, status
from fastapi.responses import JSONResponse
from limits import parse
from limits.storage import MemoryStorage
from limits.strategies import FixedWindowRateLimiter, MovingWindowRateLimiter
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from config import settings

logger = logging.getLogger(__name__)

LOGIN_LIMIT_POR_IP = "30/minute"
LOGIN_LIMIT_POR_CUENTA = parse("5/minute")
DETALLE_429 = "Demasiados intentos de inicio de sesión. Espera un minuto y vuelve a intentarlo."


# Por visitante, sumando todas las rutas. Un local entero sale por la misma dirección:
# cocina y barra gastan 24/min cada una solo con refrescarse, y la venta en directo 6/min.
# Medido: esas tres pantallas y otra recorriendo toda la app sin parar suman 229/min.
LIMITE_GENERAL = parse("300/minute")
LIMITE_GUARDAR = parse("60/minute")
DETALLE_429_GENERAL = "Demasiadas peticiones. Espera un minuto y vuelve a intentarlo."
METODOS_LECTURA = frozenset({"GET", "HEAD", "OPTIONS"})


def client_ip(request: Request) -> str:
    valor = request.headers.get(settings.CLIENT_IP_HEADER, "").split(",")[-1].strip()
    try:
        ip = ip_address(valor)
    except ValueError:
        return get_remote_address(request)
    if isinstance(ip, IPv6Address):
        if ip.ipv4_mapped:
            return str(ip.ipv4_mapped)
        return str(ip_network((int(ip), 64), strict=False))
    return str(ip)


limiter = Limiter(key_func=client_ip)

_cuenta_storage = MemoryStorage()
_cuenta_limiter = MovingWindowRateLimiter(_cuenta_storage)

# Ventana fija: guarda un número por visitante, no una marca por petición.
_general_storage = MemoryStorage()
_general_limiter = FixedWindowRateLimiter(_general_storage)
_UN_AVISO_POR_MINUTO = parse("1/minute")


class LimiteVisitanteMiddleware:
    """Freno general por visitante y otro menor para lo que guarda. HTTP 429 si se supera."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        ip = client_ip(Request(scope))
        superado = None
        if not _general_limiter.hit(LIMITE_GENERAL, "general", ip):
            superado = (LIMITE_GENERAL, "general")
        elif scope["method"] not in METODOS_LECTURA and not _general_limiter.hit(
            LIMITE_GUARDAR, "guardar", ip
        ):
            superado = (LIMITE_GUARDAR, "guardar")
        if superado is None:
            await self.app(scope, receive, send)
            return

        limite, nombre = superado
        # Un aviso por visitante y minuto: si no, cada petición frenada llenaría el registro.
        if _general_limiter.hit(_UN_AVISO_POR_MINUTO, "aviso", ip):
            logger.warning("Límite %s superado ip=%s", nombre, ip)
        fin_ventana = _general_limiter.get_window_stats(limite, nombre, ip).reset_time
        respuesta = JSONResponse(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            content={"detail": DETALLE_429_GENERAL},
            headers={"Retry-After": str(min(60, max(1, round(fin_ventana - time.time()))))},
        )
        await respuesta(scope, receive, send)


def check_login_por_cuenta(request: Request, email: str) -> None:
    """5/minuto por IP + email. HTTP 429 si se supera."""
    ip = client_ip(request)
    if not _cuenta_limiter.hit(LOGIN_LIMIT_POR_CUENTA, "login", ip, email.strip().lower()):
        logger.warning("Rate limit login (cuenta) ip=%s", ip)
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=DETALLE_429)


async def rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded) -> JSONResponse:
    logger.warning("Rate limit %s ip=%s", request.url.path, client_ip(request))
    return JSONResponse(status_code=status.HTTP_429_TOO_MANY_REQUESTS, content={"detail": DETALLE_429})


def reset_rate_limits() -> None:
    limiter.reset()
    _cuenta_storage.reset()
    _general_storage.reset()
