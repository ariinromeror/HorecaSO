import { useEffect, useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Layers, Plus } from 'lucide-react'
import RecetaModal from './components/RecetaModal'
import RecetasTable from './components/RecetasTable'
import { formatEuro } from './recetasUtils'
import { BTN_PRIMARY } from './constants'
import { useRecetas } from './hooks/useRecetas'

export default function RecetasPage() {
  const r = useRecetas()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const detalleQ = searchParams.get('detalle')

  useEffect(() => {
    if (!detalleQ) return
    navigate(
      `/admin/recetas/elaboraciones?receta=${encodeURIComponent(detalleQ)}`,
      { replace: true }
    )
  }, [detalleQ, navigate])

  const platosSemaforo = useMemo(
    () =>
      (r.recetasSemaforo || []).filter((row) => row.es_elaboracion !== true),
    [r.recetasSemaforo]
  )

  return (
    <div className="min-h-full min-w-0 max-w-full overflow-x-hidden text-tinta">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <p className="text-[15px] text-suave">
          Solo aparecen platos marcados en carta con &quot;tiene receta&quot;
          (cocina / coste). Bebidas embotelladas u otros sin ese marcador no
          se listan aquí. Las elaboraciones tienen su propio panel.
        </p>
        <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
          <Link
            to="/admin/costes"
            className="flex h-12 items-center justify-center gap-2 rounded-lg border border-linea px-4 font-medium"
          >
            Gastos operativos
          </Link>
          <Link
            to="/admin/recetas/elaboraciones"
            className="flex h-12 items-center justify-center gap-2 rounded-lg border border-linea px-4 font-medium"
          >
            <Layers size={20} strokeWidth={1.5} />
            Elaboraciones
          </Link>
          <Link
            to="/admin/recetas/elaboraciones"
            className={`flex h-12 items-center justify-center gap-2 ${BTN_PRIMARY}`}
          >
            <Plus size={20} strokeWidth={1.5} />
            Nueva receta
          </Link>
        </div>
      </div>

      {r.feedback ? (
        <div
          className={`mb-4 rounded-lg border px-4 py-3 text-[15px] ${
            r.feedback.type === 'success'
              ? 'border-verde bg-toque text-verde'
              : 'border-rojo bg-rojo-fondo text-rojo'
          }`}
          role={r.feedback.type === 'error' ? 'alert' : 'status'}
        >
          {r.feedback.msg}
        </div>
      ) : null}

      <details className="mb-6 rounded-xl border border-linea bg-hoja p-4">
        <summary className="cursor-pointer text-[15px] font-semibold text-tinta">
          Ingredientes del almacén — precios de compra (referencia)
        </summary>
        <p className="mt-2 text-sm text-suave">
          Lista de artículos con coste unitario en inventario. Úsala para
          contrastar con el desglose de cada receta al abrir un plato.
        </p>
        <div className="mt-3 max-h-56 overflow-y-auto overflow-x-auto rounded-lg border border-linea">
          <table className="horeca-body-text w-full min-w-[480px] text-left text-xs">
            <thead className="sticky top-0 bg-campo">
              <tr>
                <th className="px-3 py-2 font-semibold text-suave">
                  Artículo
                </th>
                <th className="px-3 py-2 font-semibold text-suave">
                  SKU
                </th>
                <th className="px-3 py-2 font-semibold text-suave">
                  Unidad
                </th>
                <th className="px-3 py-2 font-semibold text-suave">
                  Precio / ud.
                </th>
              </tr>
            </thead>
            <tbody>
              {r.articulosOrdenados.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-3 py-4 text-center text-sm text-suave"
                  >
                    Sin artículos en inventario todavía.
                  </td>
                </tr>
              ) : (
                r.articulosOrdenados.map((a) => (
                  <tr
                    key={a.id}
                    className="border-t border-linea"
                  >
                    <td className="px-3 py-2">{a.nombre || '—'}</td>
                    <td className="px-3 py-2 text-suave">
                      {a.sku || '—'}
                    </td>
                    <td className="px-3 py-2">{a.unidad_medida || '—'}</td>
                    <td className="px-3 py-2 font-medium">
                      {formatEuro(
                        a.coste_unitario_efectivo ?? a.coste_unitario
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </details>

      <RecetasTable
        loadingSemaforo={r.loadingSemaforo}
        recetasSemaforo={platosSemaforo}
        filtroColor={r.filtroColor}
        setFiltroColor={r.setFiltroColor}
        onCardClick={r.handleCardClick}
        onDeleteReceta={r.handleDeleteReceta}
        apiError={
          r.feedback?.type === 'error' ? r.feedback.msg : null
        }
      />

      <RecetaModal
        open={r.modalCrear}
        onClose={() => r.setModalCrear(false)}
        modalError={r.modalError}
        formCrear={r.formCrear}
        setFormCrear={r.setFormCrear}
        productosSinReceta={r.productosSinReceta}
        onCrearReceta={r.handleCrearReceta}
      />
    </div>
  )
}
