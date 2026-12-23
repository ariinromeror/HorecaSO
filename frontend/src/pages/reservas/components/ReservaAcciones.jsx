import { BTN_SECONDARY, SURFACE } from '../constants'

export default function ReservaAcciones({
  modalEstado,
  patchingEstado,
  aplicarEstadoReserva,
  cerrarModalEstado,
}) {
  if (!modalEstado) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-tinta/60 p-4">
      <div
        className={`${SURFACE} w-full max-w-md p-6 shadow-xl`}
      >
        <h2 className="mb-4 text-lg font-bold text-tinta">
          Cambiar estado — {modalEstado.nombre_cliente}
        </h2>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={patchingEstado}
            onClick={() => aplicarEstadoReserva('confirmada')}
            className="h-12 w-full rounded-lg bg-info font-semibold text-white hover:bg-info disabled:opacity-40"
          >
            Confirmar
          </button>
          <button
            type="button"
            disabled={patchingEstado}
            onClick={() => aplicarEstadoReserva('sentada')}
            className="h-12 w-full rounded-lg bg-verde font-semibold text-white hover:bg-verde-fuerte disabled:opacity-40"
          >
            Sentar
          </button>
          <button
            type="button"
            disabled={patchingEstado}
            onClick={() => aplicarEstadoReserva('cancelada')}
            className="h-12 w-full rounded-lg bg-rojo font-semibold text-white hover:bg-rojo-fuerte disabled:opacity-40"
          >
            Cancelar reserva
          </button>
          <button
            type="button"
            disabled={patchingEstado}
            onClick={() => aplicarEstadoReserva('no_show')}
            className="h-12 w-full rounded-lg bg-suave font-semibold text-white hover:bg-suave disabled:opacity-40"
          >
            No show
          </button>
          <button
            type="button"
            disabled={patchingEstado}
            onClick={cerrarModalEstado}
            className={`${BTN_SECONDARY} mt-2 w-full`}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
