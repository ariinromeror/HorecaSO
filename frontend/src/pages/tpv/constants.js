export const MESA_OCUPADA_SIN_TICKET_MSG =
  'Mesa ocupada sin ticket abierto visible'

export function formatEuro(n) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(Number(n) || 0)
}

export const INPUT_COBR =
  'h-10 w-full min-w-0 rounded-lg border border-linea bg-campo px-3 text-[15px] text-tinta focus:border-verde focus:outline-none'

/** Select reparto por persona (design system; evita colapso en fila flex) */
export const SELECT_METODO_PARTE =
  'block h-auto min-h-[2.25rem] w-full min-w-0 bg-campo border border-linea rounded-lg px-2 py-1 text-xs text-tinta'

export const METODOS_DIVISION = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'tarjeta_credito', label: 'Tarjeta crédito' },
  { value: 'tarjeta_debito', label: 'Tarjeta débito' },
  { value: 'bizum', label: 'Bizum' },
  { value: 'transferencia', label: 'Transferencia' },
  { value: 'invitacion', label: 'Invitación' },
]

export function labelMetodoPago(codigo) {
  const m = METODOS_DIVISION.find((x) => x.value === codigo)
  return m ? m.label : codigo || '—'
}
