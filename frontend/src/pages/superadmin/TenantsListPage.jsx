import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle, ChevronLeft, ChevronRight, Building2, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { getSuperadminTenants } from '../../services/api'
import CreateTenantModal from './CreateTenantModal'

const PAGE_SIZE = 20

function formatDate(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'short',
      timeStyle: 'short',
    })
  } catch {
    return iso
  }
}

export default function TenantsListPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [data, setData] = useState({ items: [], total: 0, page_size: PAGE_SIZE })
  const [showCreate, setShowCreate] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getSuperadminTenants(page, PAGE_SIZE)
      setData(res.data)
    } catch (e) {
      const msg =
        e.response?.data?.detail ||
        e.message ||
        'No se pudo cargar el listado'
      setError(typeof msg === 'string' ? msg : 'Error al cargar tenants')
      setData({ items: [], total: 0, page_size: PAGE_SIZE })
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    load()
  }, [load])

  const totalPages = Math.max(
    1,
    Math.ceil((data.total || 0) / (data.page_size || PAGE_SIZE))
  )

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Building2
            className="text-verde"
            size={28}
            strokeWidth={1.5}
          />
          <div>
            <h2 className="text-lg font-bold text-tinta">
              Tenants
            </h2>
            <p className="text-sm text-suave">
              {data.total != null ? `${data.total} registros` : ''}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setFeedback(null)
            setShowCreate(true)
          }}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-verde px-5 text-sm font-semibold text-white hover:bg-verde-fuerte"
        >
          <Plus size={18} strokeWidth={1.5} />
          Crear local
        </button>
      </div>

      {feedback ? (
        <div className="mb-4 rounded-lg border border-verde bg-toque px-4 py-3 text-sm text-verde">
          {feedback}
        </div>
      ) : null}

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
                  Nombre
                </th>
                <th className="px-4 py-3 font-semibold text-tinta">
                  Slug
                </th>
                <th className="px-4 py-3 font-semibold text-tinta">
                  NIF
                </th>
                <th className="px-4 py-3 font-semibold text-tinta">
                  Plan
                </th>
                <th className="px-4 py-3 font-semibold text-tinta">
                  Activo
                </th>
                <th className="px-4 py-3 font-semibold text-tinta">
                  Alta
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-suave"
                  >
                    Cargando…
                  </td>
                </tr>
              ) : data.items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-suave"
                  >
                    No hay tenants
                  </td>
                </tr>
              ) : (
                data.items.map((row) => (
                  <tr
                    key={row.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate(`/superadmin/tenants/${row.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        navigate(`/superadmin/tenants/${row.id}`)
                      }
                    }}
                    className="cursor-pointer border-b border-linea transition-colors last:border-0 hover:bg-toque"
                  >
                    <td className="px-4 py-3 font-medium text-tinta">
                      {row.nombre}
                    </td>
                    <td className="px-4 py-3 text-suave">
                      {row.email_slug ? `@${row.email_slug}.com` : '—'}
                    </td>
                    <td className="px-4 py-3 text-suave">
                      {row.nif || '—'}
                    </td>
                    <td className="px-4 py-3 text-suave">
                      {row.plan || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          row.activo
                            ? 'inline-flex rounded-full bg-toque px-2.5 py-0.5 text-xs font-medium text-verde'
                            : 'inline-flex rounded-full bg-linea px-2.5 py-0.5 text-xs font-medium text-suave'
                        }
                      >
                        {row.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-suave">
                      {formatDate(row.created_at)}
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
              Página {page} de {totalPages}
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

      {showCreate ? (
        <CreateTenantModal
          onClose={() => setShowCreate(false)}
          onCreated={(data) => {
            const email = data?.admin_email || ''
            setFeedback(
              email
                ? `Local creado. Admin: ${email}`
                : 'Local creado correctamente'
            )
            setPage(1)
            load()
            setTimeout(() => setFeedback(null), 4000)
          }}
        />
      ) : null}
    </div>
  )
}
