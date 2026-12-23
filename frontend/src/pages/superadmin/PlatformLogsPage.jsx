import { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Filter,
  ScrollText,
} from 'lucide-react'
import { getSuperadminPlatformLogs } from '../../services/api'

const PAGE_SIZE = 20

function formatDate(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'short',
      timeStyle: 'medium',
    })
  } catch {
    return iso
  }
}

function formatDetalle(detalle) {
  if (detalle == null) return '—'
  try {
    const s =
      typeof detalle === 'string' ? detalle : JSON.stringify(detalle)
    return s.length > 120 ? `${s.slice(0, 117)}…` : s
  } catch {
    return String(detalle)
  }
}

export default function PlatformLogsPage() {
  const [page, setPage] = useState(1)
  const [fechaDesde, setFechaDesde] = useState('')
  const [fechaHasta, setFechaHasta] = useState('')
  const [appliedDesde, setAppliedDesde] = useState('')
  const [appliedHasta, setAppliedHasta] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [data, setData] = useState({
    items: [],
    total: 0,
    page_size: PAGE_SIZE,
  })

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const params = {
      page,
      page_size: PAGE_SIZE,
    }
    if (appliedDesde) params.fecha_desde = appliedDesde
    if (appliedHasta) params.fecha_hasta = appliedHasta
    try {
      const res = await getSuperadminPlatformLogs(params)
      setData(res.data)
    } catch (e) {
      const msg =
        e.response?.data?.detail ||
        e.message ||
        'No se pudieron cargar los logs'
      setError(typeof msg === 'string' ? msg : 'Error al cargar')
      setData({ items: [], total: 0, page_size: PAGE_SIZE })
    } finally {
      setLoading(false)
    }
  }, [page, appliedDesde, appliedHasta])

  useEffect(() => {
    load()
  }, [load])

  const applyFilters = () => {
    setPage(1)
    setAppliedDesde(fechaDesde)
    setAppliedHasta(fechaHasta)
  }

  const totalPages = Math.max(
    1,
    Math.ceil((data.total || 0) / (data.page_size || PAGE_SIZE))
  )

  return (
    <div>
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <ScrollText
            className="text-verde"
            size={28}
            strokeWidth={1.5}
          />
          <div>
            <h2 className="text-lg font-bold text-tinta">
              Logs de plataforma
            </h2>
            <p className="text-sm text-suave">
              Auditoría superadmin
            </p>
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-linea bg-hoja p-4 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="flex min-w-[140px] flex-1 flex-col gap-1">
          <label
            htmlFor="log-desde"
            className="text-xs font-medium text-suave"
          >
            Desde
          </label>
          <input
            id="log-desde"
            type="date"
            value={fechaDesde}
            onChange={(e) => setFechaDesde(e.target.value)}
            className="rounded-lg border border-linea bg-campo px-3 py-2 text-sm text-tinta"
          />
        </div>
        <div className="flex min-w-[140px] flex-1 flex-col gap-1">
          <label
            htmlFor="log-hasta"
            className="text-xs font-medium text-suave"
          >
            Hasta
          </label>
          <input
            id="log-hasta"
            type="date"
            value={fechaHasta}
            onChange={(e) => setFechaHasta(e.target.value)}
            className="rounded-lg border border-linea bg-campo px-3 py-2 text-sm text-tinta"
          />
        </div>
        <button
          type="button"
          onClick={applyFilters}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-verde px-4 py-2 text-sm font-medium text-white hover:bg-verde-fuerte"
        >
          <Filter size={18} strokeWidth={1.5} />
          Aplicar filtros
        </button>
      </div>

      {error ? (
        <div
          className="mb-4 flex items-center gap-2 rounded-lg border border-rojo bg-rojo-fondo px-4 py-3 text-sm text-rojo"
          role="alert"
        >
          <AlertTriangle size={18} strokeWidth={1.5} />
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-linea bg-hoja">
        <div className="overflow-x-auto">
          <table className="horeca-body-text w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-linea bg-campo">
                <th className="px-4 py-3 font-semibold text-tinta">
                  Fecha
                </th>
                <th className="px-4 py-3 font-semibold text-tinta">
                  Actor
                </th>
                <th className="px-4 py-3 font-semibold text-tinta">
                  Acción
                </th>
                <th className="px-4 py-3 font-semibold text-tinta">
                  Detalle
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-suave"
                  >
                    Cargando…
                  </td>
                </tr>
              ) : data.items.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-suave"
                  >
                    No hay registros
                  </td>
                </tr>
              ) : (
                data.items.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-linea last:border-0"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-suave">
                      {formatDate(row.created_at)}
                    </td>
                    <td className="max-w-[140px] truncate px-4 py-3 font-mono text-xs text-tinta">
                      {row.usuario_id || '—'}
                    </td>
                    <td className="px-4 py-3 text-tinta">
                      {row.accion || row.modulo || '—'}
                    </td>
                    <td
                      className="max-w-[280px] truncate px-4 py-3 text-suave"
                      title={formatDetalle(row.detalle)}
                    >
                      {formatDetalle(row.detalle)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && data.items.length > 0 ? (
          <div className="flex flex-col items-stretch justify-between gap-3 border-t border-linea px-4 py-3 sm:flex-row sm:items-center">
            <p className="text-sm text-suave">
              Página {page} de {totalPages} · {data.total} registros
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-linea px-3 py-1.5 text-sm font-medium text-tinta transition-colors enabled:hover:bg-toque disabled:opacity-40"
              >
                <ChevronLeft size={18} strokeWidth={1.5} />
                Anterior
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-linea px-3 py-1.5 text-sm font-medium text-tinta transition-colors enabled:hover:bg-toque disabled:opacity-40"
              >
                Siguiente
                <ChevronRight size={18} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
