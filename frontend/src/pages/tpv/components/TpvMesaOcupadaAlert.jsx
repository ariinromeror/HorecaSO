/**
 * Bloque de error cuando la mesa está ocupada sin ticket visible + acciones.
 */
export default function TpvMesaOcupadaAlert({
  message,
  liberarMesaLoading,
  onLiberarMesa,
  onVolverSala,
}) {
  return (
    <div
      className="border-b border-rojo bg-rojo-fondo px-4 py-3 text-center text-sm text-rojo"
      role="alert"
    >
      <p>{message}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          disabled={liberarMesaLoading}
          onClick={onLiberarMesa}
          className="flex h-12 items-center rounded-lg bg-verde px-4 text-[15px] font-medium text-white disabled:opacity-50"
        >
          {liberarMesaLoading ? 'Liberando…' : 'Liberar mesa'}
        </button>
        <button
          type="button"
          onClick={onVolverSala}
          className="flex h-12 items-center rounded-lg border border-linea bg-hoja px-4 text-[15px] font-medium text-tinta"
        >
          Volver a sala
        </button>
      </div>
    </div>
  )
}
