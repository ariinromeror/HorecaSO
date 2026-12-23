export function semaforoMeta(s) {
  switch (s) {
    case 'verde':
      return {
        bar: 'bg-verde',
        text: 'text-verde',
        border: 'border-verde',
        badge: 'bg-toque text-verde border-verde',
        dot: 'bg-verde',
        label: 'Rentable',
      }
    case 'amarillo':
      return {
        bar: 'bg-aviso',
        text: 'text-aviso',
        border: 'border-aviso',
        badge: 'bg-aviso-fondo text-aviso border-aviso',
        dot: 'bg-aviso',
        label: 'Revisar',
      }
    case 'rojo':
      return {
        bar: 'bg-rojo',
        text: 'text-rojo',
        border: 'border-rojo',
        badge: 'bg-rojo-fondo text-rojo border-rojo',
        dot: 'bg-rojo',
        label: 'Crítico',
      }
    case 'sin_venta':
      return {
        bar: 'bg-info',
        text: 'text-info',
        border: 'border-info',
        badge: 'bg-info-fondo text-info border-info',
        dot: 'bg-info',
        label: 'Elaboración',
      }
    case 'sin_receta':
      return {
        bar: 'bg-info',
        text: 'text-info',
        border: 'border-info',
        badge:
          'bg-info-fondo text-info border-info',
        dot: 'bg-info',
        label: 'Sin receta',
      }
    default:
      return {
        bar: 'bg-suave',
        text: 'text-suave',
        border: 'border-linea',
        badge: 'bg-campo text-suave border-linea',
        dot: 'bg-suave',
        label: 'Sin receta',
      }
  }
}
