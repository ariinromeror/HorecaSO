import { useNavigate } from 'react-router-dom'
import EmptyState from '../../components/shared/EmptyState'
import Loader from '../../components/shared/Loader'
import VentaLiveCards from './components/VentaLiveCards'
import VentaLiveTable from './components/VentaLiveTable'
import { useVentaLivePolling } from './hooks/useVentaLivePolling'

export default function VentaLivePage() {
  const navigate = useNavigate()
  const v = useVentaLivePolling()

  const goTpv = (id) => navigate(`/tpv/${id}`)

  if (v.initialLoad && !v.dashboard && !v.error) {
    return <Loader />
  }

  if (v.error && !v.dashboard) {
    return <EmptyState message={v.error} />
  }

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-center gap-3 border-b border-linea pb-4">
        <div className="ml-auto flex items-center gap-2 text-[15px] text-suave">
          <span
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
              v.isRefreshing
                ? 'animate-pulse bg-verde'
                : 'bg-suave'
            }`}
            aria-hidden
          />
          <span>
            Actualizado hace {v.secondsAgo} segundo{v.secondsAgo === 1 ? '' : 's'}
          </span>
        </div>
      </header>

      {v.error ? (
        <div
          className="mb-4 rounded-lg border border-aviso bg-aviso-fondo px-4 py-2 text-[15px] text-aviso"
          role="status"
        >
          {v.error}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <VentaLiveCards
          ventasHoy={v.ventasHoy}
          mesasActivas={v.mesasActivas}
          goTpv={goTpv}
          topProductos={v.topProductos}
          maxCantidad={v.maxCantidad}
        />
        <VentaLiveTable
          ticketsDia={v.ticketsDia}
          abrirDetalleTicket={v.abrirDetalleTicket}
          panelAbierto={v.panelAbierto}
          cerrarPanel={v.cerrarPanel}
          panelAnimIn={v.panelAnimIn}
          ticketDetalle={v.ticketDetalle}
          panelTicketId={v.panelTicketId}
          loadingDetalle={v.loadingDetalle}
          detalleError={v.detalleError}
          lineasSubtotalSum={v.lineasSubtotalSum}
          mostrarPagosRegistrados={v.mostrarPagosRegistrados}
        />
      </div>
    </div>
  )
}
