export const ROLES_ACCESO = ['admin', 'director']

export const INPUT =
  'w-full min-w-0 max-w-full rounded-lg border border-linea bg-fondo px-3 py-2.5 text-[15px] text-tinta focus:border-verde focus:outline-none'
export const SELECT = `${INPUT} appearance-none`
export const SURFACE =
  'rounded-xl border border-linea bg-hoja'
export const PAGE_BG = 'min-h-full bg-fondo'
export const TAB_BTN =
  'h-12 min-h-[48px] border-b-2 px-4 text-[15px] font-semibold transition-colors'

export const ZONAS = [
  { value: '', label: 'Todas' },
  { value: 'interior', label: 'Interior' },
  { value: 'terraza', label: 'Terraza' },
  { value: 'barra', label: 'Barra' },
  { value: 'jardín', label: 'Jardín' },
]

export const MESES = [
  { value: 1, label: 'Enero' },
  { value: 2, label: 'Febrero' },
  { value: 3, label: 'Marzo' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Mayo' },
  { value: 6, label: 'Junio' },
  { value: 7, label: 'Julio' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Septiembre' },
  { value: 10, label: 'Octubre' },
  { value: 11, label: 'Noviembre' },
  { value: 12, label: 'Diciembre' },
]

export function isoToday() {
  const d = new Date()
  return d.toISOString().slice(0, 10)
}

export function isoMinusDays(days) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString().slice(0, 10)
}

export function fmtEuro(n) {
  const x = Number(n)
  if (Number.isNaN(x)) return '0.00 €'
  return `${x.toFixed(2)} €`
}

export function fmtNum(n, suffix = '') {
  const x = Number(n)
  if (Number.isNaN(x)) return `0${suffix}`
  return `${x.toFixed(2)}${suffix}`
}

export function badgeClasificacion(cls) {
  const c = String(cls || '').toLowerCase()
  if (c === 'estrella')
    return 'bg-toque text-verde'
  if (c === 'vaca')
    return 'bg-aviso-fondo text-aviso'
  if (c === 'interrogante')
    return 'bg-info-fondo text-info'
  if (c === 'perro')
    return 'bg-rojo-fondo text-rojo'
  return 'bg-campo text-suave'
}

export const BCG_ORDER = ['interrogante', 'estrella', 'perro', 'vaca']

export const BCG_META = {
  interrogante: {
    label: 'Interrogante',
    sub: 'Baja popularidad · Alto margen',
    cellClass:
      'border-info bg-info-fondo',
    titleClass: 'text-info',
  },
  estrella: {
    label: 'Ganador',
    sub: 'Alta popularidad · Alto margen',
    cellClass:
      'border-verde bg-toque',
    titleClass: 'text-verde',
  },
  perro: {
    label: 'Bajo rendimiento',
    sub: 'Baja popularidad · Bajo margen',
    cellClass: 'border-rojo bg-rojo-fondo',
    titleClass: 'text-rojo',
  },
  vaca: {
    label: 'Motor de ventas',
    sub: 'Alta popularidad · Bajo margen',
    cellClass:
      'border-aviso bg-aviso-fondo',
    titleClass: 'text-aviso',
  },
}

/** Etiqueta visible para claves API estrella|vaca|perro|interrogante */
export function labelClasificacion(cls) {
  const c = String(cls || '').toLowerCase()
  return BCG_META[c]?.label || (cls ? String(cls) : '—')
}
