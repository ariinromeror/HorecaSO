# Dockerfile — HorecaSO API (contexto: backend/)

# Fijada por digest: la misma imagen base en cada construcción. Para actualizarla:
# docker buildx imagetools inspect python:3.12-slim
FROM python:3.12-slim@sha256:d348349087e79cfc52b4a3eda389c62ff9cee8f71f01cafb9e0f4e3e7eb70c14

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt \
    && useradd --uid 10001 --no-create-home --shell /usr/sbin/nologin app

# El código queda de root: el usuario de la app lo lee pero no lo puede cambiar.
COPY . .

USER 10001

EXPOSE 8000

# Un solo proceso: los límites por visitante se cuentan en memoria de cada proceso.
CMD ["sh", "-c", "exec gunicorn main:app -w 1 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:${PORT:-8000} --timeout 120"]
