export const INPUT_MERMAS =
  'w-full min-w-0 max-w-full bg-campo border border-linea rounded-lg px-4 py-3 text-[15px] text-tinta focus:outline-none focus:border-verde'
export const TABLE_WRAP_MERMAS =
  'bg-hoja border border-linea rounded-xl overflow-hidden'
export const BTN_PRIMARY_MERMAS =
  'h-12 px-6 bg-verde hover:bg-verde-fuerte text-white font-semibold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2'
export const BTN_DANGER_MERMAS =
  'h-12 px-6 bg-rojo hover:bg-rojo-fuerte text-white font-semibold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2'
export const BTN_SECONDARY_MERMAS =
  'h-10 px-4 rounded-lg bg-campo border border-linea text-tinta font-medium inline-flex items-center justify-center gap-2'

export const ICON_MERMAS = { strokeWidth: 1.5, className: 'shrink-0' }

export const MOTIVO_OPTS = [
  { value: 'caducidad', label: 'Caducidad' },
  { value: 'rotura', label: 'Rotura' },
  { value: 'error_cocina', label: 'Error cocina' },
  { value: 'sobrante', label: 'Sobrante' },
  { value: 'otro', label: 'Otro' },
]

export function firstDayOfMonthISO() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}-01`
}

export function todayISO() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function isSameLocalDay(isoString, refDate) {
  if (!isoString) return false
  const dt = new Date(isoString)
  if (Number.isNaN(dt.getTime())) return false
  return (
    dt.getFullYear() === refDate.getFullYear() &&
    dt.getMonth() === refDate.getMonth() &&
    dt.getDate() === refDate.getDate()
  )
}

export function formatFechaHora(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function parseMotivoCategoria(motivoStr) {
  if (!motivoStr || typeof motivoStr !== 'string') return 'otro'
  const t = motivoStr.trim()
  const base = t.split(':')[0].trim().toLowerCase()
  const known = ['caducidad', 'rotura', 'error_cocina', 'sobrante', 'otro']
  if (known.includes(base)) return base
  return 'otro'
}

export function badgeMotivoClass(cat) {
  switch (cat) {
    case 'caducidad':
      return 'bg-aviso-fondo text-aviso'
    case 'rotura':
      return 'bg-info-fondo text-info'
    case 'error_cocina':
      return 'bg-info-fondo text-info'
    case 'sobrante':
      return 'bg-campo text-suave'
    default:
      return 'bg-campo text-suave'
  }
}

export function labelMotivo(cat) {
  const o = MOTIVO_OPTS.find((x) => x.value === cat)
  return o ? o.label : cat
}

export function costeLinea(cantidad, costeUnitario) {
  if (costeUnitario == null || Number.isNaN(Number(costeUnitario))) return null
  return Number(cantidad) * Number(costeUnitario)
}

export function formatEuro2(n) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(n) || 0)
}
