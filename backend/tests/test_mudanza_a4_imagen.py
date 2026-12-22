"""
Mudanza A4 — La imagen no corre como administrador ni se lleva claves dentro.
La comprobación sobre la imagen construida está en docs/TESTING.md.
"""

import re
from pathlib import Path

BACKEND = Path(__file__).resolve().parent.parent


def _instrucciones(nombre: str) -> list[str]:
    texto = (BACKEND / "Dockerfile").read_text(encoding="utf-8").replace("\\\n", " ")
    return [ln for ln in texto.splitlines() if ln.startswith(nombre + " ")]


def test_base_fijada_por_digest():
    bases = _instrucciones("FROM")
    assert bases and all(re.search(r"@sha256:[0-9a-f]{64}\b", b) for b in bases), bases


def test_ultimo_usuario_sin_privilegios():
    usuarios = _instrucciones("USER")
    assert usuarios, "falta USER"
    assert usuarios[-1].split()[1].split(":")[0] not in ("root", "0")


def test_un_solo_proceso():
    (cmd,) = _instrucciones("CMD")
    assert re.search(r"(-w|--workers)[ =]1\b", cmd), cmd


def test_dockerignore_deja_fuera_claves_y_lo_que_no_se_usa():
    reglas = set((BACKEND / ".dockerignore").read_text(encoding="utf-8").split())
    faltan = {".env*", ".pgtest", "tests", "scripts", "sql", "**/__pycache__"} - reglas
    assert not faltan, faltan
    assert not any(r.startswith("!") for r in reglas)
