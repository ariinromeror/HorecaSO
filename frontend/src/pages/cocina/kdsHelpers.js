export const ICON = { strokeWidth: 1.5, className: 'shrink-0' }

export function badgeComandaClass(alerta) {
  switch (alerta) {
    case 'critico':
      return 'bg-rojo-fondo text-rojo'
    case 'warning':
      return 'bg-aviso-fondo text-aviso'
    default:
      return 'bg-toque text-verde'
  }
}

export function badgeComandaLabel(alerta) {
  switch (alerta) {
    case 'critico':
      return 'Urgente'
    case 'warning':
      return 'Atención'
    default:
      return 'Al día'
  }
}

export function cardTopBorder(alerta) {
  switch (alerta) {
    case 'critico':
      return 'border-t-4 border-t-rojo'
    case 'warning':
      return 'border-t-4 border-t-aviso'
    default:
      return 'border-t-4 border-t-verde'
  }
}

export function cardBgClass(alerta) {
  if (alerta === 'critico') {
    return 'bg-rojo-fondo'
  }
  return 'bg-hoja'
}

export function lineaWaitClass(alerta) {
  switch (alerta) {
    case 'critico':
      return 'text-rojo font-bold'
    case 'warning':
      return 'text-aviso'
    default:
      return 'text-verde'
  }
}

export function estadoBadgeClass(estado) {
  const e = (estado || 'pendiente').toLowerCase()
  if (e === 'preparando') {
    return 'bg-info-fondo text-info'
  }
  if (e === 'listo') {
    return 'bg-toque text-verde'
  }
  if (e === 'servido') {
    return 'bg-campo text-suave'
  }
  return 'bg-campo text-suave'
}

export function estadoLabel(estado) {
  const e = (estado || 'pendiente').toLowerCase()
  if (e === 'preparando') return 'Preparando'
  if (e === 'listo') return 'Listo'
  if (e === 'servido') return 'Ya terminado'
  return 'Pendiente'
}

export function destinoKdsBadgeClass(destino) {
  const d = String(destino || 'cocina').toLowerCase()
  if (d === 'barra') {
    return 'bg-info-fondo text-info'
  }
  if (d === 'cocina') {
    return 'bg-aviso-fondo text-aviso'
  }
  return 'bg-campo text-suave'
}

export function emptyKdsCopy(rol) {
  const r = String(rol || '').toLowerCase()
  if (r === 'barra') {
    return {
      title: 'Sin comandas en barra',
      subtitle:
        'Cuando en el TPV se pidan bebidas/barra, aparecerán aquí. No es un fallo: la pantalla está lista.',
    }
  }
  if (r === 'cocina') {
    return {
      title: 'Sin comandas en cocina',
      subtitle:
        'Cuando en el TPV se envíen platos a cocina, aparecerán aquí. Pantalla a pantalla completa a propósito.',
    }
  }
  return {
    title: 'Sin comandas activas',
    subtitle:
      'El KDS es pantalla completa (sin menú lateral). Vuelve al ERP con el botón superior. Las comandas llegan al añadir productos en el TPV.',
  }
}

export function minutosDesde(iso) {
  if (!iso) return null
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return null
  return Math.max(0, Math.round((Date.now() - t) / 60000))
}

export function tituloKdsPorRol(rol) {
  const r = String(rol || '').toLowerCase()
  if (r === 'barra') return 'Barra KDS'
  if (r === 'cocina') return 'Cocina KDS'
  return 'KDS — Sala'
}
