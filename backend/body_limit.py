"""
Tamaño máximo de petición.

FastAPI lee el cuerpo entero antes de comprobar la sesión, así que sin este tope un
desconocido puede llenar la memoria. Con Content-Length se rechaza sin leer nada; sin él
se cuentan los bytes según llegan. Debe ser el middleware más interno: la excepción que
lanza `recibir` la convierte en respuesta el manejador de errores de la app.
"""

from fastapi import HTTPException, status
from fastapi.responses import JSONResponse

MAX_BYTES = 64 * 1024
# Foto de 8 MB en base64 y algo de margen. Esas rutas comprueban la sesión antes de leer.
MAX_BYTES_POR_RUTA = {"/api/facturas-proveedor/escanear-ia": 11_500_000}
DETALLE_413 = "El envío es demasiado grande"


class LimiteTamanoMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        maximo = MAX_BYTES_POR_RUTA.get(scope["path"], MAX_BYTES)
        declarado = dict(scope["headers"]).get(b"content-length")
        if declarado is not None:
            rechazo = None
            if not declarado.isdigit():
                rechazo = JSONResponse({"detail": "Content-Length no válido"}, 400)
            elif int(declarado) > maximo:
                rechazo = JSONResponse({"detail": DETALLE_413}, 413)
            if rechazo:
                await rechazo(scope, receive, send)
                return

        leido = 0

        async def recibir():
            nonlocal leido
            mensaje = await receive()
            if mensaje["type"] == "http.request":
                leido += len(mensaje.get("body", b""))
                if leido > maximo:
                    raise HTTPException(
                        status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail=DETALLE_413
                    )
            return mensaje

        await self.app(scope, recibir, send)
