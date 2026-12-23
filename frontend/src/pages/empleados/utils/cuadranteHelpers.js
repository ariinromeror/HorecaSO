export function puestoPillClass(puesto) {
  const p = String(puesto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\u0300/g, '')
  if (p === 'sala')
    return 'bg-info-fondo text-info'
  if (p === 'cocina')
    return 'bg-aviso-fondo text-aviso'
  if (p === 'barra')
    return 'bg-info-fondo text-info'
  if (p === 'almacen' || p === 'almacén')
    return 'bg-campo text-suave'
  return 'bg-linea text-tinta'
}

export function mondayOfDate(ref) {
  const d = new Date(ref)
  d.setHours(0, 0, 0, 0)
  const day = d.getDay()
  const offset = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + offset)
  return d
}

export function addDays(d, n) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  x.setHours(0, 0, 0, 0)
  return x
}

export function toISODate(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function formatDM(d) {
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })
}

export function timeToHHMM(t) {
  if (t == null || t === '') return ''
  const s = String(t)
  if (s.includes('T')) return s.split('T')[1].slice(0, 5)
  return s.slice(0, 5)
}

export function displayHora(t) {
  const h = timeToHHMM(t)
  return h || '—'
}

export function normalizeAssignment(a) {
  return {
    empleado_id: String(a.empleado_id),
    fecha: String(a.fecha).slice(0, 10),
    hi: timeToHHMM(a.hora_inicio),
    hf: timeToHHMM(a.hora_fin),
    puesto: String(a.puesto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/\u0300/g, ''),
  }
}

export function multisetDiffCount(baseline, current) {
  const key = (x) => JSON.stringify(x)
  const countMap = (arr) => {
    const m = new Map()
    for (const raw of arr) {
      const k = key(normalizeAssignment(raw))
      m.set(k, (m.get(k) || 0) + 1)
    }
    return m
  }
  const mb = countMap(baseline)
  const mc = countMap(current)
  const all = new Set([...mb.keys(), ...mc.keys()])
  let diff = 0
  for (const k of all) {
    diff += Math.abs((mb.get(k) || 0) - (mc.get(k) || 0))
  }
  return diff
}
