import MesaCard from '../../sala/components/MesaCard'
import TopProductoRow from '../../../components/shared/TopProductoRow'

function formatEuro(n) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(Number(n) || 0)
}

export default function VentaLiveCards({
  ventasHoy,
  mesasActivas,
  goTpv,
  topProductos,
  maxCantidad,
}) {
  return (
    <>
      <div className="rounded-xl border border-linea bg-hoja p-4 text-center shadow-sm sm:p-6 lg:col-span-3 lg:p-8">
        <p className="horeca-nums text-4xl font-bold text-verde sm:text-5xl lg:text-6xl">
          {formatEuro(ventasHoy)}
        </p>
        <p className="mt-2 text-[15px] font-medium text-suave">
          Ventas de hoy
        </p>
      </div>

      <div className="rounded-xl border border-linea bg-hoja p-4 shadow-sm sm:p-6 lg:col-span-2">
        <h2 className="mb-4 text-lg font-semibold text-tinta">
          Mesas activas ahora
        </h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-4 md:grid-cols-5">
          {mesasActivas.map((mesa) => (
            <MesaCard key={mesa.id} mesa={mesa} onNavigate={goTpv} />
          ))}
        </div>
        {mesasActivas.length === 0 ? (
          <p className="text-[15px] text-suave">
            No hay mesas libres u ocupadas para mostrar.
          </p>
        ) : null}
      </div>

      <div className="rounded-xl border border-linea bg-hoja p-4 shadow-sm sm:p-6 lg:col-span-1">
        <h2 className="mb-4 text-lg font-semibold text-tinta">
          Top productos del día
        </h2>
        {topProductos.length === 0 ? (
          <p className="text-[15px] text-suave">
            Sin ventas hoy
          </p>
        ) : (
          topProductos.map((item, i) => {
            const c = Number(item.cantidad) || 0
            const pct = (c / maxCantidad) * 100
            return (
              <TopProductoRow
                key={`${item.nombre}-${i}`}
                nombre={item.nombre}
                cantidad={c}
                pct={pct}
              />
            )
          })
        )}
      </div>
    </>
  )
}
