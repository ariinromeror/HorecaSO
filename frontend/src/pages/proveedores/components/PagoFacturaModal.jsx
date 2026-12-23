export default function PagoFacturaModal({
  puedeEscribir,
  pagada,
  onMarcarPagada,
}) {
  if (!puedeEscribir || pagada) return null
  return (
    <button
      type="button"
      onClick={onMarcarPagada}
      className="mt-4 w-full rounded-lg bg-verde py-2.5 text-sm font-semibold text-white"
    >
      Marcar como pagada
    </button>
  )
}
