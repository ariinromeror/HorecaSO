export function formatEuro(n) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(Number(n) || 0)
}

export const METODO_LABEL = {
  efectivo: 'Efectivo',
  tarjeta_credito: 'Tarjeta crédito',
  tarjeta_debito: 'Tarjeta débito',
  bizum: 'Bizum',
  transferencia: 'Transferencia',
  invitacion: 'Invitación',
  mixto: 'Mixto',
}

export function metodoEtiqueta(mp) {
  if (!mp) return '—'
  return METODO_LABEL[mp] || mp
}

export function horaDesdeIso(iso) {
  if (!iso) return '—'
  try {
    const d = new Date(iso)
    return d.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  } catch {
    return '—'
  }
}

export function fechaHoraDesdeIso(iso) {
  if (!iso) return '—'
  try {
    const d = new Date(iso)
    return d.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  } catch {
    return '—'
  }
}

export function ticketIdCorto(id) {
  if (!id) return '—'
  const s = String(id).replace(/-/g, '')
  return s.slice(-8).toUpperCase()
}

export function EstadoBadge({ estado }) {
  const e = String(estado || '').toLowerCase()
  if (e === 'abierto') {
    return (
      <span className="inline-flex rounded-md bg-toque px-2 py-0.5 text-xs font-semibold text-verde">
        Abierto
      </span>
    )
  }
  if (e === 'cobrado') {
    return (
      <span className="inline-flex rounded-md bg-toque px-2 py-0.5 text-xs font-semibold text-verde">
        Cobrado
      </span>
    )
  }
  if (e === 'anulado') {
    return (
      <span className="inline-flex rounded-md bg-rojo-fondo px-2 py-0.5 text-xs font-semibold text-rojo">
        Anulado
      </span>
    )
  }
  return (
    <span className="inline-flex rounded-md bg-linea px-2 py-0.5 text-xs font-semibold text-suave">
      {estado || '—'}
    </span>
  )
}

export function MetodoBadgeTabla({ metodoPago }) {
  if (metodoPago == null) {
    return <span className="text-sm text-suave">—</span>
  }
  if (String(metodoPago).toLowerCase() === 'mixto') {
    return (
      <span className="inline-flex rounded-md border border-info bg-info-fondo px-2 py-0.5 text-xs font-semibold text-info">
        Dividido
      </span>
    )
  }
  return (
    <span className="inline-flex rounded-md border border-linea bg-campo px-2 py-0.5 text-xs font-medium text-tinta">
      {metodoEtiqueta(metodoPago)}
    </span>
  )
}
