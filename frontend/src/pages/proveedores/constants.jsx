export const INPUT_FACTURAS =

  'w-full min-w-0 max-w-full rounded-lg border border-linea bg-campo px-3 py-2 text-[15px] text-tinta focus:border-verde focus:outline-none'

export const BTN_PRIMARY_FACTURAS =

  'inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-verde px-4 text-sm font-semibold text-white transition-colors hover:bg-verde-fuerte disabled:opacity-40'

export const ROLES_ESCRITURA = ['admin', 'director', 'almacen']



export function hoyISO() {

  const d = new Date()

  const z = (n) => String(n).padStart(2, '0')

  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`

}



export function formatEuro(n) {

  if (n == null || n === '') return '—'

  return new Intl.NumberFormat('es-ES', {

    style: 'currency',

    currency: 'EUR',

  }).format(Number(n))

}



export function fechaCortaFactura(iso) {

  if (!iso) return '—'

  try {

    const s = String(iso).slice(0, 10)

    const [y, m, d] = s.split('-')

    return d && m && y ? `${d}/${m}/${y}` : iso

  } catch {

    return '—'

  }

}



/** Días hasta vencimiento (negativo = vencida). */

export function diasHastaVencimiento(fechaVenc) {

  if (!fechaVenc) return null

  const s = String(fechaVenc).slice(0, 10)

  const [y, m, d] = s.split('-').map(Number)

  if (!y || !m || !d) return null

  const v = new Date(y, m - 1, d)

  const t = new Date()

  t.setHours(0, 0, 0, 0)

  v.setHours(0, 0, 0, 0)

  return Math.round((v - t) / 86400000)

}



export function textoVencimiento(f, dias) {

  if (f.pagada) return '—'

  if (dias == null) return fechaCortaFactura(f.fecha_vencimiento) || '—'

  if (dias < 0) {

    return (

      <span className="font-medium text-rojo">

        Vencida hace {Math.abs(dias)} día{Math.abs(dias) === 1 ? '' : 's'}

      </span>

    )

  }

  if (dias <= 7) {

    return (

      <span className="font-medium text-aviso">

        Vence en {dias} día{dias === 1 ? '' : 's'}

      </span>

    )

  }

  return fechaCortaFactura(f.fecha_vencimiento)

}



export function badgeEstadoPago(f, dias) {

  if (f.pagada) {

    return (

      <span className="rounded-md bg-toque px-2 py-0.5 text-xs font-semibold text-verde">

        Pagada

      </span>

    )

  }

  if (dias != null && dias < 0) {

    return (

      <span className="rounded-md bg-rojo-fondo px-2 py-0.5 text-xs font-semibold text-rojo">

        Vencida

      </span>

    )

  }

  return (

    <span className="rounded-md bg-aviso-fondo px-2 py-0.5 text-xs font-semibold text-aviso">

      Pendiente

    </span>

  )

}



export const INPUT_PROVEEDOR =

  'w-full rounded-lg border border-linea bg-campo px-3 py-2.5 text-[15px] text-tinta focus:border-verde focus:outline-none'

export const BTN_PRIMARY_PROVEEDOR =

  'inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-verde px-4 text-sm font-semibold text-white transition-colors hover:bg-verde-fuerte disabled:opacity-40'



export function fechaCortaProveedor(iso) {

  if (!iso) return '—'

  try {

    return new Date(iso).toLocaleDateString('es-ES')

  } catch {

    return '—'

  }

}

