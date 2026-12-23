import { Loader2 } from 'lucide-react'

const SURFACE =
  'rounded-xl border border-linea bg-hoja'

/**
 * Vista previa compartida: cards en móvil, tabla en md+.
 * @param {{ key: string, label: string, align?: 'left'|'right', format?: (v, row) => string }[]} columns
 * @param {Record<string, unknown>[]} rows
 */
export default function ReportesPreviewTable({
  columns,
  rows,
  loading,
  emptyMessage = 'Sin datos para los filtros seleccionados.',
  summary,
  title,
}) {
  if (loading) {
    return (
      <div
        className={`${SURFACE} flex items-center justify-center gap-2 p-8 text-[15px] text-suave`}
      >
        <Loader2 className="animate-spin" size={18} strokeWidth={1.5} />
        Cargando…
      </div>
    )
  }

  if (!rows || rows.length === 0) {
    return (
      <div
        className={`${SURFACE} p-6 text-[15px] text-suave`}
      >
        {emptyMessage}
      </div>
    )
  }

  const cell = (col, row) => {
    const raw = row[col.key]
    if (col.format) return col.format(raw, row)
    if (raw == null || raw === '') return '—'
    return String(raw)
  }

  return (
    <div className={`${SURFACE} overflow-hidden`}>
      {title ? (
        <div className="border-b border-linea px-4 py-3">
          <h3 className="text-[15px] font-semibold text-tinta">
            {title}
          </h3>
        </div>
      ) : null}

      {summary ? (
        <div className="border-b border-linea bg-fondo px-4 py-3 text-[15px] text-tinta">
          {summary}
        </div>
      ) : null}

      {/* Móvil: cards */}
      <ul className="divide-y divide-linea md:hidden">
        {rows.map((row, i) => (
          <li key={row.id || row._key || i} className="space-y-1.5 p-4">
            {columns.map((col) => (
              <div
                key={col.key}
                className="flex items-start justify-between gap-3 text-[15px]"
              >
                <span className="shrink-0 text-suave">
                  {col.label}
                </span>
                <span
                  className={`min-w-0 text-right font-medium text-tinta ${
                    col.align === 'right' ? '' : ''
                  }`}
                >
                  {cell(col, row)}
                </span>
              </div>
            ))}
          </li>
        ))}
      </ul>

      {/* Desktop: tabla */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[480px] text-left text-[15px]">
          <thead>
            <tr className="border-b border-linea bg-fondo">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 font-semibold text-suave ${
                    col.align === 'right' ? 'text-right' : ''
                  }`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={row.id || row._key || i}
                className="border-b border-linea last:border-0"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 text-tinta ${
                      col.align === 'right' ? 'text-right tabular-nums' : ''
                    }`}
                  >
                    {cell(col, row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export const BTN_PRIMARY =
  'inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-verde px-6 font-semibold text-white transition-colors hover:bg-verde-fuerte disabled:opacity-40 sm:flex-none'
export const BTN_SECONDARY =
  'inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-linea bg-campo px-6 font-semibold text-tinta transition-colors hover:border-verde-fuerte disabled:opacity-40 sm:flex-none'

export function euro(v) {
  if (v == null || Number.isNaN(Number(v))) return '—'
  return `${Number(v).toFixed(2)} €`
}
