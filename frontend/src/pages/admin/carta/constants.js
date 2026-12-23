export const PRESET_COLORS = [
  '#ef4444',
  '#f97316',
  '#f59e0b',
  '#84cc16',
  '#22c55e',
  '#14b8a6',
  '#3b82f6',
  '#a855f7',
]

export const BTN_PRIMARY =
  'h-12 px-6 bg-verde hover:bg-verde-fuerte text-white font-semibold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed'
export const BTN_DANGER =
  'h-10 px-4 bg-rojo-fondo hover:bg-rojo-fondo text-rojo border border-rojo rounded-lg transition-colors'
export const INPUT =
  'w-full min-w-0 max-w-full bg-campo border border-linea rounded-lg px-4 py-3 text-[15px] text-tinta focus:outline-none focus:border-verde'
export const CARD =
  'bg-hoja border border-linea rounded-xl'

export function labelDestinoKds(d) {
  const v = String(d || 'cocina').toLowerCase()
  if (v === 'barra') return 'Barra'
  if (v === 'ninguno') return 'Sin KDS'
  return 'Cocina'
}
