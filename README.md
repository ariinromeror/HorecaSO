<a href="https://horeca-so.vercel.app/login"><img src="docs/img/portada.png" alt="HorecaSO, el sistema de un restaurante entero, con la app en un móvil y su icono" width="100%"></a>

<p align="center">
  <a href="https://horeca-so.vercel.app/login"><b>Probar la demo</b></a> ·
  <a href="docs/GUIA_TECNICA.md">Guía técnica</a> ·
  <a href="docs/SCHEMA_BASE_DATOS.md">Base de datos</a> ·
  <a href="docs/MANUAL_USUARIO_HORECASO.md">Manual de uso</a>
</p>

<p align="center">
  <a href="https://github.com/ariinromeror/HorecaSO/actions/workflows/tests.yml"><img src="https://github.com/ariinromeror/HorecaSO/actions/workflows/tests.yml/badge.svg?branch=main" alt="Estado de las pruebas"></a>
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white" alt="Python 3.12">
  <img src="https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/PostgreSQL-316192?logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB" alt="React 19">
  <img src="https://img.shields.io/badge/PWA-instalable-5A0FC8?logo=pwa&logoColor=white" alt="PWA instalable">
</p>

## Cuánto te costó de verdad ese plato

Un restaurante suele llevar la caja en un programa, el almacén en un Excel y los turnos en un papel. Ninguno habla con los otros, así que nadie sabe cuánto gana con cada plato.

HorecaSO lo junta en un solo sitio: la mesa, la cocina, las recetas con su coste, el almacén, el personal y una caja con un registro que la base de datos no deja modificar.

<img src="docs/img/recorrido.gif" alt="Recorrido por HorecaSO: entrada, sala, caja, cocina, ventas en directo, recetas, almacén, reservas, turnos y cierre de caja" width="100%">

## Pruébalo en un minuto

Abre **[la demo](https://horeca-so.vercel.app/login)** y pulsa un botón. No hace falta cuenta.

| Entra como | Y prueba esto |
|---|---|
| **Administrador** | Abre una mesa, añade platos y mira el coste de cada receta |
| **Camarero** | Toma nota desde el móvil |
| **Cocinero** | Mira cómo llegan los pedidos a la pantalla de cocina |

El servidor gratuito se duerme: la primera carga puede tardar un minuto. Los datos son inventados y cualquiera puede cambiarlos.

## Instálala en el móvil

HorecaSO es una **PWA**: se instala como una app, con su icono, y se abre sin la barra del navegador.

- **iPhone:** abre la demo en Safari, pulsa Compartir y «Añadir a pantalla de inicio».
- **Android:** en Chrome, menú y «Instalar aplicación».

El camarero toma nota desde el móvil y la pantalla respeta el notch del iPhone.

## De la mesa a la caja

```mermaid
flowchart LR
    A[Camarero<br>toma nota] --> B[Pantalla<br>de cocina]
    B --> C[Cobro,<br>entero o dividido]
    C --> E[Registro de caja<br>encadenado SHA-256]
    E --> F[Ventas en directo<br>e informes]
```

## Así se ve

| La caja, con una mesa abierta | El mismo pedido en la cocina |
|---|---|
| ![Caja con una mesa abierta](docs/screenshots/v2/adm-tpv.png) | ![Pantalla de cocina](docs/screenshots/v2/adm-kds.png) |
| **El almacén** | **Los turnos de la semana** |
| ![Inventario](docs/screenshots/v2/adm-inventario.png) | ![Cuadrante de turnos](docs/screenshots/v2/adm-cuadrante.png) |

## Lo difícil, por dentro

- **Varios restaurantes en la misma base de datos.** Cada consulta filtra por negocio, y hay pruebas que intentan leer los datos de otro y deben fallar.
- **Dos personas a la vez.** En el almacén sale primero lo más antiguo, y las salidas simultáneas no gastan el mismo producto dos veces. [Hay una prueba para eso](backend/tests/test_hso11_stock_fifo.py).
- **Dinero sin errores de redondeo.** Todos los importes usan `Decimal`, nunca números con coma flotante.
- **Un registro que delata los cambios.** Cada cobro guarda la huella del anterior, y la base de datos rechaza editar o borrar.
- **SQL a la vista.** Sin ORM: `asyncpg` y consultas escritas a mano.

| | |
|---|---|
| **165** rutas de API | **229** pruebas automáticas |
| **45** tablas | **8** tipos de usuario |

Las pruebas corren contra un PostgreSQL de verdad en cada cambio.

## Con qué está hecho

```mermaid
flowchart LR
    U[Móvil, tablet<br>u ordenador] --> V[React 19 + Vite<br>en Vercel]
    V -->|JWT| R[FastAPI<br>en Render]
    R -->|asyncpg| N[(PostgreSQL<br>en Neon)]
    R -.-> G[Groq: lee fotos<br>de facturas]
```

<details>
<summary><b>Arrancarlo en tu ordenador</b></summary>

Necesitas Python 3.12, Node y PostgreSQL 15.

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env    # pon aquí tus datos
uvicorn main:app --reload
```

```bash
cd frontend
npm install
npm run dev
```

La base de datos se crea con los archivos de `backend/sql/`. Para las pruebas, mira [docs/TESTING.md](docs/TESTING.md).

</details>

## Lo que todavía no hace

- **No envía nada a Hacienda.** Guarda el registro encadenado, pero su formato no está validado con la AEAT.
- **Vender un plato no descuenta los ingredientes del almacén.** Las salidas se apuntan a mano.
- **La cocina se actualiza preguntando cada 5 segundos**, no al instante.
- **Es un proyecto personal.** Ningún restaurante lo usa todavía en su día a día.

---

Hecho por **Arin Romero**, aprendiendo por su cuenta y con IA como herramienta · [GitHub](https://github.com/ariinromeror)
