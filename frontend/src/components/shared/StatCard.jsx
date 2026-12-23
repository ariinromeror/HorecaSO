const valueColorClass = {
  amber: 'text-verde',
  green: 'text-verde',
  red: 'text-rojo',
  white: 'text-tinta',
}

export default function StatCard({ label, value, Icon, color = 'white', trend }) {
  const valueClass = valueColorClass[color] || valueColorClass.white

  let trendContent = null
  if (trend != null && String(trend).length > 0) {
    const s = String(trend)
    if (s.startsWith('+')) {
      trendContent = (
        <p className="mt-1 text-sm font-medium text-verde">
          ↑ {trend}
        </p>
      )
    } else if (s.startsWith('-')) {
      trendContent = (
        <p className="mt-1 text-sm font-medium text-rojo">
          ↓ {trend}
        </p>
      )
    }
  }

  return (
    <div className="rounded-xl border border-linea bg-hoja p-4 shadow-sm sm:p-6">
      <div className="flex items-start justify-between">
        <span className="text-sm text-suave">
          {label}
        </span>
        {Icon ? (
          <Icon
            size={22}
            strokeWidth={1.5}
            className="opacity-40 text-suave"
            aria-hidden
          />
        ) : null}
      </div>
      <p className={`horeca-nums mt-2 text-3xl font-bold sm:text-4xl ${valueClass}`}>
        {value}
      </p>
      {trendContent}
    </div>
  )
}
