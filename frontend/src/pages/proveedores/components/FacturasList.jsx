import { Eye } from 'lucide-react'
import EmptyState from '../../../components/shared/EmptyState'
import Loader from '../../../components/shared/Loader'
import {
  badgeEstadoPago,
  diasHastaVencimiento,
  fechaCortaFactura,
  formatEuro,
  INPUT_FACTURAS,
  textoVencimiento,
} from '../constants'

export default function FacturasList({
  tabActiva,
  setTabActiva,
  filtros,
  setFiltros,
  syncProveedorUrl,
  proveedores,
  error,
  loading,
  listaMostrada,
  puedeEscribir,
  marcarPagada,
  abrirLineas,
}) {
  return (
    <>
      <div className="mb-4 flex gap-2 border-b border-linea">
        <button
          type="button"
          onClick={() => setTabActiva('todas')}
          className={`border-b-2 px-4 py-2 text-sm font-medium ${
            tabActiva === 'todas'
              ? 'border-verde text-verde'
              : 'border-transparent text-suave'
          }`}
        >
          Todas
        </button>
        <button
          type="button"
          onClick={() => setTabActiva('pendientes')}
          className={`border-b-2 px-4 py-2 text-sm font-medium ${
            tabActiva === 'pendientes'
              ? 'border-verde text-verde'
              : 'border-transparent text-suave'
          }`}
        >
          Pendientes de pago
        </button>
      </div>

      {tabActiva === 'todas' ? (
        <div className="mb-4 grid min-w-0 max-w-full gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col text-xs font-medium text-suave">
            Proveedor
            <select
              value={filtros.proveedor_id}
              onChange={(e) => {
                const v = e.target.value
                setFiltros((f) => ({ ...f, proveedor_id: v }))
                syncProveedorUrl(v)
              }}
              className={`${INPUT_FACTURAS} mt-1`}
            >
              <option value="">Todos</option>
              {proveedores.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col text-xs font-medium text-suave">
            Estado pago
            <select
              value={filtros.pagada}
              onChange={(e) =>
                setFiltros((f) => ({ ...f, pagada: e.target.value }))
              }
              className={`${INPUT_FACTURAS} mt-1`}
            >
              <option value="">Todas</option>
              <option value="false">Pendientes</option>
              <option value="true">Pagadas</option>
            </select>
          </label>
          <label className="flex flex-col text-xs font-medium text-suave">
            Desde
            <input
              type="date"
              value={filtros.desde}
              onChange={(e) =>
                setFiltros((f) => ({ ...f, desde: e.target.value }))
              }
              className={`${INPUT_FACTURAS} mt-1`}
            />
          </label>
          <label className="flex flex-col text-xs font-medium text-suave">
            Hasta
            <input
              type="date"
              value={filtros.hasta}
              onChange={(e) =>
                setFiltros((f) => ({ ...f, hasta: e.target.value }))
              }
              className={`${INPUT_FACTURAS} mt-1`}
            />
          </label>
        </div>
      ) : null}

      {error ? (
        <p className="mb-4 text-sm text-rojo">{error}</p>
      ) : null}

      {loading ? (
        <Loader />
      ) : listaMostrada.length === 0 ? (
        <EmptyState message="No hay facturas" />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-xl border border-linea bg-hoja shadow-sm lg:block">
            <table className="horeca-body-text w-full min-w-[960px] text-left text-sm">
              <thead>
                <tr className="border-b border-linea">
                  <th className="px-3 py-2 font-semibold text-suave">
                    Fecha
                  </th>
                  <th className="px-3 py-2 font-semibold text-suave">
                    Nº Factura
                  </th>
                  <th className="px-3 py-2 font-semibold text-suave">
                    Proveedor
                  </th>
                  <th className="px-3 py-2 font-semibold text-suave">
                    Total
                  </th>
                  <th className="px-3 py-2 font-semibold text-suave">
                    Vencimiento
                  </th>
                  <th className="px-3 py-2 font-semibold text-suave">
                    Estado
                  </th>
                  <th className="px-3 py-2 font-semibold text-suave">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {listaMostrada.map((f) => {
                  const dias =
                    tabActiva === 'pendientes' && f.dias_vencimiento != null
                      ? f.dias_vencimiento
                      : diasHastaVencimiento(f.fecha_vencimiento)
                  return (
                    <tr
                      key={f.id}
                      className="border-b border-linea"
                    >
                      <td className="px-3 py-2 text-tinta">
                        {fechaCortaFactura(f.fecha)}
                      </td>
                      <td className="px-3 py-2 text-tinta">
                        {f.numero_factura || '—'}
                      </td>
                      <td className="px-3 py-2 text-tinta">
                        {f.proveedor_nombre || '—'}
                      </td>
                      <td className="px-3 py-2 font-medium text-tinta">
                        {formatEuro(f.total)}
                      </td>
                      <td className="px-3 py-2 text-sm">
                        {textoVencimiento(f, dias)}
                      </td>
                      <td className="px-3 py-2">{badgeEstadoPago(f, dias)}</td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-1">
                          {puedeEscribir && !f.pagada ? (
                            <button
                              type="button"
                              onClick={() => marcarPagada(f.id)}
                              className="rounded-lg border border-verde px-2 py-1 text-xs font-medium text-verde"
                            >
                              Marcar pagada
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => abrirLineas(f)}
                            className="inline-flex items-center gap-1 rounded-lg border border-linea px-2 py-1 text-xs"
                          >
                            <Eye size={14} strokeWidth={1.5} />
                            Ver líneas
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 lg:hidden">
            {listaMostrada.map((f) => {
              const dias =
                tabActiva === 'pendientes' && f.dias_vencimiento != null
                  ? f.dias_vencimiento
                  : diasHastaVencimiento(f.fecha_vencimiento)
              return (
                <div
                  key={f.id}
                  className="rounded-xl border border-linea bg-hoja p-4"
                >
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-tinta">
                      {f.proveedor_nombre}
                    </span>
                    {badgeEstadoPago(f, dias)}
                  </div>
                  <p className="mt-1 text-sm text-suave">
                    {fechaCortaFactura(f.fecha)} · {f.numero_factura || 'S/N'}
                  </p>
                  <p className="mt-2 text-lg font-bold text-verde">
                    {formatEuro(f.total)}
                  </p>
                  <p className="mt-1 text-sm">{textoVencimiento(f, dias)}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {puedeEscribir && !f.pagada ? (
                      <button
                        type="button"
                        onClick={() => marcarPagada(f.id)}
                        className="rounded-lg bg-toque px-3 py-1.5 text-sm text-verde"
                      >
                        Marcar pagada
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => abrirLineas(f)}
                      className="rounded-lg border border-linea px-3 py-1.5 text-sm"
                    >
                      Ver líneas
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}
