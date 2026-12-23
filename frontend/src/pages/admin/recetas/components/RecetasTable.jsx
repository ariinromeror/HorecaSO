import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Layers, Plus } from 'lucide-react'
import CosteSemaforo from './CosteSemaforo'
import { BTN_PRIMARY } from '../constants'

export default function RecetasTable({
  loadingSemaforo,
  recetasSemaforo,
  filtroColor,
  setFiltroColor,
  onCardClick,
  onDeleteReceta,
  apiError,
}) {
  const conteos = useMemo(() => {
    let v = 0
    let a = 0
    let r = 0
    for (const row of recetasSemaforo) {
      if (row.semaforo === 'verde') v += 1
      else if (row.semaforo === 'amarillo') a += 1
      else if (row.semaforo === 'rojo') r += 1
    }
    return { verde: v, amarillo: a, rojo: r }
  }, [recetasSemaforo])

  const { sinReceta, conReceta } = useMemo(() => {
    const sin = []
    const con = []
    for (const row of recetasSemaforo) {
      if (row.semaforo === 'sin_receta' || row.receta_id == null) {
        sin.push(row)
      } else {
        con.push(row)
      }
    }
    return { sinReceta: sin, conReceta: con }
  }, [recetasSemaforo])

  const cardsFiltradas = useMemo(() => {
    const base = [...conReceta, ...sinReceta]
    if (filtroColor === 'todos') return base
    return base.filter((row) => row.semaforo === filtroColor)
  }, [conReceta, sinReceta, filtroColor])

  const sinDatos = !loadingSemaforo && recetasSemaforo.length === 0
  const filtroVacio =
    !loadingSemaforo && recetasSemaforo.length > 0 && cardsFiltradas.length === 0

  return (
    <>
      {!sinDatos ? (
        <>
          <div className="mb-6 flex flex-wrap gap-3">
            <span className="inline-flex items-center rounded-lg border border-verde bg-toque px-4 py-2 text-sm font-medium text-verde">
              Verde {conteos.verde} platos
            </span>
            <span className="inline-flex items-center rounded-lg border border-aviso bg-aviso-fondo px-4 py-2 text-sm font-medium text-aviso">
              Amarillo {conteos.amarillo} platos
            </span>
            <span className="inline-flex items-center rounded-lg border border-rojo bg-rojo-fondo px-4 py-2 text-sm font-medium text-rojo">
              Rojo {conteos.rojo} platos
            </span>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            {[
              { id: 'todos', label: 'Todos' },
              { id: 'verde', label: 'Verde' },
              { id: 'amarillo', label: 'Amarillo' },
              { id: 'rojo', label: 'Rojo' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFiltroColor(f.id)}
                className={`h-10 rounded-lg px-4 text-[15px] font-medium transition-colors ${
                  filtroColor === f.id
                    ? 'bg-verde text-white'
                    : 'border border-linea bg-campo text-suave'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </>
      ) : null}

      {loadingSemaforo ? (
        <p className="text-[15px] text-suave">
          Cargando…
        </p>
      ) : sinDatos ? (
        <div className="rounded-xl border border-linea bg-hoja p-8 text-center">
          <BookOpen
            size={48}
            strokeWidth={1.5}
            className="mx-auto text-verde"
            aria-hidden
          />
          <h3 className="mt-4 text-lg font-bold text-tinta">
            Aún no hay platos con receta
          </h3>
          <p className="mx-auto mt-2 max-w-md text-[15px] text-suave">
            Aquí solo salen productos de Carta marcados con «tiene receta».
            Puedes activar ese marcador en Carta o crear el plato y sus
            ingredientes en Elaboraciones.
          </p>
          {apiError ? (
            <p
              className="mx-auto mt-4 max-w-md rounded-lg border border-rojo bg-rojo-fondo px-4 py-3 text-sm text-rojo"
              role="alert"
            >
              {apiError}
            </p>
          ) : null}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/admin/carta"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-linea px-5 font-medium text-tinta"
            >
              <BookOpen size={20} strokeWidth={1.5} />
              Ir a Carta
            </Link>
            <Link
              to="/admin/recetas/elaboraciones"
              className={`inline-flex h-12 items-center justify-center gap-2 ${BTN_PRIMARY}`}
            >
              <Plus size={20} strokeWidth={1.5} />
              Nueva receta
            </Link>
            <Link
              to="/admin/recetas/elaboraciones"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-linea px-5 font-medium text-tinta"
            >
              <Layers size={20} strokeWidth={1.5} />
              Elaboraciones
            </Link>
          </div>
        </div>
      ) : filtroVacio ? (
        <div className="rounded-xl border border-linea bg-hoja p-6 text-center">
          <p className="text-[15px] text-suave">
            No hay platos con ese color de semáforo.
          </p>
          <button
            type="button"
            onClick={() => setFiltroColor('todos')}
            className="mt-4 h-12 rounded-lg bg-verde px-5 font-semibold text-white hover:bg-verde-fuerte"
          >
            Ver todos
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {conReceta.some((r) => cardsFiltradas.includes(r)) ? (
            <section>
              <h3 className="mb-3 text-[15px] font-semibold text-tinta">
                Con receta e ingredientes
              </h3>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {cardsFiltradas
                  .filter((row) => row.receta_id != null)
                  .map((row) => (
                    <CosteSemaforo
                      key={
                        row.receta_id ||
                        row.producto_id ||
                        row.articulo_salida_id ||
                        'row'
                      }
                      row={row}
                      onClick={onCardClick}
                      onDeleteReceta={onDeleteReceta}
                    />
                  ))}
              </div>
            </section>
          ) : null}
          {sinReceta.some((r) => cardsFiltradas.includes(r)) ? (
            <section>
              <h3 className="mb-1 text-[15px] font-semibold text-tinta">
                Sin receta todavía
              </h3>
              <p className="mb-3 text-sm text-suave">
                Pulsa la tarjeta para enlazar el producto a una receta nueva, o
                abre Elaboraciones para el editor completo con ingredientes.
              </p>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {cardsFiltradas
                  .filter(
                    (row) =>
                      row.semaforo === 'sin_receta' || row.receta_id == null
                  )
                  .map((row) => (
                    <CosteSemaforo
                      key={row.producto_id || 'row'}
                      row={row}
                      onClick={onCardClick}
                    />
                  ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </>
  )
}
