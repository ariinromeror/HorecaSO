import { ChevronRight } from 'lucide-react'
import VentaLiveTicketPanel from './VentaLiveTicketPanel'
import {
  EstadoBadge,
  MetodoBadgeTabla,
  formatEuro,
  horaDesdeIso,
} from './ventaLiveFormat'

export default function VentaLiveTable({
  ticketsDia,
  abrirDetalleTicket,
  panelAbierto,
  cerrarPanel,
  panelAnimIn,
  ticketDetalle,
  panelTicketId,
  loadingDetalle,
  detalleError,
  lineasSubtotalSum,
  mostrarPagosRegistrados,
}) {
  return (
    <>
      <div className="overflow-hidden rounded-xl border border-linea bg-hoja shadow-sm lg:col-span-3">
        <div className="border-b border-linea p-6">
          <h2 className="text-lg font-semibold text-tinta">
            Tickets del día
          </h2>
          <p className="mt-1 text-sm text-suave">
            Todos los tickets del local creados hoy (actualización cada 30 s)
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="horeca-body-text w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-linea">
                <th className="px-4 py-2 font-semibold text-suave">
                  Hora
                </th>
                <th className="px-4 py-2 font-semibold text-suave">
                  Mesa
                </th>
                <th className="px-4 py-2 font-semibold text-suave">
                  Camarero
                </th>
                <th className="px-4 py-2 font-semibold text-suave">
                  Estado
                </th>
                <th className="px-4 py-2 font-semibold text-suave">
                  Productos
                </th>
                <th className="px-4 py-2 font-semibold text-suave">
                  Total
                </th>
                <th className="px-4 py-2 font-semibold text-suave">
                  Método
                </th>
                <th
                  className="w-10 px-2 py-2 font-semibold text-suave"
                  aria-label="Abrir detalle"
                />
              </tr>
            </thead>
            <tbody>
              {ticketsDia.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-suave"
                  >
                    No hay tickets para mostrar
                  </td>
                </tr>
              ) : (
                ticketsDia.map((t) => {
                  const est = String(t.estado || '').toLowerCase()
                  const totalClass =
                    est === 'cobrado'
                      ? 'font-semibold text-verde'
                      : est === 'abierto'
                        ? 'font-semibold text-aviso'
                        : 'font-medium text-tinta'
                  const numLineas = Number(t.num_lineas) || 0
                  return (
                    <tr
                      key={t.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => abrirDetalleTicket(t.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          abrirDetalleTicket(t.id)
                        }
                      }}
                      className="cursor-pointer border-b border-linea transition-colors hover:bg-toque"
                    >
                      <td className="whitespace-nowrap px-4 py-2 text-tinta">
                        {horaDesdeIso(t.created_at)}
                      </td>
                      <td className="px-4 py-2 text-tinta">
                        {t.mesa_numero != null && t.mesa_numero !== ''
                          ? String(t.mesa_numero)
                          : 'Sin mesa'}
                      </td>
                      <td className="max-w-[8rem] truncate px-4 py-2 text-tinta">
                        {t.camarero_nombre || '—'}
                      </td>
                      <td className="px-4 py-2">
                        <EstadoBadge estado={t.estado} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-tinta">
                        {numLineas} productos
                      </td>
                      <td className={`whitespace-nowrap px-4 py-2 ${totalClass}`}>
                        {formatEuro(t.total)}
                      </td>
                      <td className="px-4 py-2">
                        <MetodoBadgeTabla metodoPago={t.metodo_pago} />
                      </td>
                      <td className="px-2 py-2 text-suave">
                        <ChevronRight
                          size={18}
                          strokeWidth={1.5}
                          aria-hidden
                        />
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <VentaLiveTicketPanel
        panelAbierto={panelAbierto}
        cerrarPanel={cerrarPanel}
        panelAnimIn={panelAnimIn}
        ticketDetalle={ticketDetalle}
        panelTicketId={panelTicketId}
        loadingDetalle={loadingDetalle}
        detalleError={detalleError}
        lineasSubtotalSum={lineasSubtotalSum}
        mostrarPagosRegistrados={mostrarPagosRegistrados}
      />
    </>
  )
}
