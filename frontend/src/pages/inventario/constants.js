export const INPUT =
  'w-full min-w-0 max-w-full bg-campo border border-linea rounded-lg px-4 py-3 text-[15px] text-tinta focus:outline-none focus:border-verde'
export const CARD_BASE =
  'bg-hoja border border-linea rounded-xl'
export const BTN_PRIMARY =
  'h-12 px-6 bg-verde hover:bg-verde-fuerte text-white font-semibold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2'
export const BTN_SECONDARY =
  'h-10 px-4 rounded-lg bg-campo border border-linea text-tinta font-medium transition-colors inline-flex items-center justify-center gap-2'
export const BTN_DANGER =
  'h-10 px-4 rounded-lg bg-rojo-fondo text-rojo border border-rojo font-medium transition-colors inline-flex items-center justify-center gap-2'

export const CATEGORIAS_ALMACEN = [
  { value: '', label: 'Todas' },
  { value: 'carnes', label: 'Carnes' },
  { value: 'pescados', label: 'Pescados' },
  { value: 'bebidas', label: 'Bebidas' },
  { value: 'lácteos', label: 'Lácteos' },
  { value: 'verduras', label: 'Verduras' },
  { value: 'secos', label: 'Secos' },
  { value: 'limpieza', label: 'Limpieza' },
  { value: 'otros', label: 'Otros' },
]

export const CATEGORIAS_FORM = CATEGORIAS_ALMACEN.filter((c) => c.value !== '')

export const UNIDADES = ['kg', 'g', 'l', 'ml', 'ud']

export const TEMP_OPTS = [
  { value: 'ambiente', label: 'Ambiente' },
  { value: 'refrigerado', label: 'Refrigerado' },
  { value: 'congelado', label: 'Congelado' },
]

export const TIPOS_MOV_FILTRO = [
  { value: '', label: 'Todos' },
  { value: 'entrada', label: 'Entrada' },
  { value: 'salida', label: 'Salida' },
  { value: 'merma', label: 'Merma' },
  { value: 'ajuste', label: 'Ajuste' },
]

export const TIPOS_MOV_MODAL = [
  { value: 'entrada', label: 'Entrada' },
  { value: 'salida', label: 'Salida' },
  { value: 'merma', label: 'Merma' },
  { value: 'ajuste', label: 'Ajuste' },
]

export const ICON_PROPS = { strokeWidth: 1.5, className: 'shrink-0' }

export function formatEuro(n) {
  if (n == null || n === '') return '—'
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(Number(n))
}

export function formatStock(n, unidad) {
  const x = Number(n)
  const s = new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4,
  }).format(x)
  return `${s} ${unidad || ''}`.trim()
}

export function tempBadgeClass(t) {
  if (t === 'refrigerado')
    return 'bg-info-fondo text-info border border-info'
  if (t === 'congelado')
    return 'bg-info-fondo text-info border border-info'
  return 'bg-campo text-suave border border-linea'
}

export function tipoMovBadgeClass(tipo) {
  switch (tipo) {
    case 'entrada':
      return 'bg-toque text-verde'
    case 'salida':
      return 'bg-rojo-fondo text-rojo'
    case 'merma':
      return 'bg-aviso-fondo text-aviso'
    case 'ajuste':
      return 'bg-info-fondo text-info'
    default:
      return 'bg-campo text-suave'
  }
}

export function cantidadMovDisplay(row) {
  const u = row.unidad_medida || ''
  const signed =
    row.delta != null && row.delta !== ''
      ? Number(row.delta)
      : Number(row.cantidad) *
        (row.tipo === 'entrada' || row.tipo === 'ajuste' ? 1 : -1)
  const abs = new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4,
  }).format(Math.abs(signed))
  const suf = u ? ` ${u}` : ''
  if (signed < 0) {
    return { text: `-${abs}${suf}`, className: 'text-rojo font-medium' }
  }
  return { text: `+${abs}${suf}`, className: 'text-verde font-medium' }
}

/** Movimientos list may not include unidad — join from articulosOpciones */
export function enrichMovimiento(m, articulosById) {
  const art = articulosById[m.articulo_id]
  return { ...m, unidad_medida: art?.unidad_medida || '' }
}

export function differsStock(inputVal, stockActual) {
  const a = Number(inputVal)
  const b = Number(stockActual)
  if (Number.isNaN(a)) return false
  return Math.abs(a - b) > 1e-6
}

export const emptyFormArticulo = () => ({
  nombre: '',
  sku: '',
  unidad_medida: 'kg',
  stock_minimo: '0.01',
  stock_maximo: '',
  coste_unitario: '',
  categoria_almacen: 'otros',
  temperatura_almacen: 'ambiente',
})
