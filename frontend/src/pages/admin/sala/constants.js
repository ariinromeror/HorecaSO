export const INPUT =
  'w-full min-w-0 max-w-full bg-campo border border-linea rounded-lg px-4 py-3 text-[15px] text-tinta focus:outline-none focus:border-verde'
export const CARD_BASE =
  'bg-hoja border border-linea rounded-xl'
export const BTN_PRIMARY =
  'h-12 px-6 bg-verde hover:bg-verde-fuerte text-white font-semibold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2'
export const BTN_SECONDARY =
  'h-10 px-4 rounded-lg bg-campo border border-linea text-tinta font-medium transition-colors inline-flex items-center justify-center gap-2'
export const BTN_DANGER =
  'h-10 px-4 rounded-lg bg-rojo-fondo text-rojo border border-rojo font-medium transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed'

export const ICON = { strokeWidth: 1.5, className: 'shrink-0' }

export const ZONAS = [
  { value: 'interior', label: 'Interior' },
  { value: 'terraza', label: 'Terraza' },
  { value: 'barra', label: 'Barra' },
]

export function normZona(z) {
  return String(z || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\u0300/g, '')
}

export function zonaBadgeClass(z) {
  const zl = normZona(z)
  if (zl === 'interior' || zl === 'sala')
    return 'bg-info-fondo text-info'
  if (zl === 'terraza')
    return 'bg-toque text-verde'
  if (zl === 'barra')
    return 'bg-aviso-fondo text-aviso'
  return 'bg-campo text-suave'
}

export function estadoBadgeClass(estado) {
  const e = String(estado || '').toLowerCase()
  if (e === 'libre')
    return 'bg-toque text-verde'
  if (e === 'ocupada')
    return 'bg-rojo-fondo text-rojo'
  if (e === 'reservada')
    return 'bg-aviso-fondo text-aviso'
  if (e === 'bloqueada')
    return 'bg-campo text-suave'
  return 'bg-campo text-suave'
}

export function estadoLabel(estado) {
  const e = String(estado || '').toLowerCase()
  if (e === 'libre') return 'Libre'
  if (e === 'ocupada') return 'Ocupada'
  if (e === 'reservada') return 'Reservada'
  if (e === 'bloqueada') return 'Bloqueada'
  return estado || '—'
}

export function zonaToFormValue(z) {
  const zl = normZona(z)
  const match = ZONAS.find((opt) => normZona(opt.value) === zl)
  return match ? match.value : 'interior'
}

export const emptyForm = () => ({
  numero: '',
  capacidad: 4,
  zona: 'interior',
})
