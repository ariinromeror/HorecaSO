export const ROLES_ACCESO_APPCC = ['admin', 'director', 'almacen', 'cocina']

export const INPUT_APPCC =
  'w-full min-w-0 max-w-full rounded-lg border border-linea bg-fondo px-3 py-2.5 text-[15px] text-tinta focus:border-verde focus:outline-none'
export const SELECT_APPCC = `${INPUT_APPCC} appearance-none`
export const TEXTAREA_APPCC = `${INPUT_APPCC} min-h-[88px] resize-y`
export const SURFACE_APPCC =
  'rounded-xl border border-linea bg-hoja'
export const BTN_PRIMARY_APPCC =
  'inline-flex h-12 min-h-[48px] items-center justify-center gap-2 rounded-lg bg-verde px-4 text-[15px] font-semibold text-white transition-colors hover:bg-verde-fuerte disabled:opacity-40'
export const BTN_SECONDARY_APPCC =
  'inline-flex h-12 min-h-[48px] items-center justify-center rounded-lg border border-linea bg-hoja px-4 text-[15px] font-semibold text-tinta disabled:opacity-40'
export const PAGE_BG_APPCC = 'min-h-full bg-fondo'
export const TAB_BTN_APPCC =
  'h-12 min-h-[48px] border-b-2 px-4 text-[15px] font-semibold transition-colors'

export const TIPOS_CONTROL = [
  { value: '', label: 'Todos' },
  { value: 'temperatura', label: 'Temperatura' },
  { value: 'higiene', label: 'Higiene' },
  { value: 'recepcion', label: 'Recepción' },
  { value: 'limpieza', label: 'Limpieza' },
  { value: 'apertura', label: 'Apertura' },
  { value: 'cierre', label: 'Cierre' },
]

export const TIPOS_MODAL = TIPOS_CONTROL.filter((t) => t.value)

export function isoToday() {
  return new Date().toISOString().slice(0, 10)
}

export function isoMinusDays(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

export function formatFechaHora(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function labelTipo(t) {
  const x = TIPOS_CONTROL.find((o) => o.value === t)
  return x ? x.label : t || '—'
}

export function emptyFormRegistro() {
  return {
    tipo_control: 'temperatura',
    nombre_equipo: '',
    temperatura: '',
    conforme: true,
    observaciones: '',
    accion_correctora: '',
  }
}
