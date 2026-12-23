import { useState } from 'react'
import { getFiscalTrimestre } from '../../../services/api'

export default function ReportesFiscal() {
  const now = new Date()
  const [anio, setAnio] = useState(String(now.getFullYear()))
  const [trimestre, setTrimestre] = useState(
    String(Math.floor(now.getMonth() / 3) + 1)
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState(null)

  const cargar = async () => {
    setLoading(true)
    setError('')
    try {
      const r = await getFiscalTrimestre(
        parseInt(anio, 10),
        parseInt(trimestre, 10)
      )
      setData(r.data)
    } catch (e) {
      setData(null)
      setError(e.response?.data?.detail || 'Error al cargar fiscal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-[15px] text-suave">
        Resumen trimestral para gestoría (Modelo 303 light): bases y cuotas de
        IVA de ventas.
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm text-suave">
          Año
          <input
            type="number"
            value={anio}
            onChange={(e) => setAnio(e.target.value)}
            className="h-12 w-28 rounded-lg border border-linea bg-campo px-3 text-[15px] text-tinta"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-suave">
          Trimestre
          <select
            value={trimestre}
            onChange={(e) => setTrimestre(e.target.value)}
            className="h-12 rounded-lg border border-linea bg-campo px-3 text-[15px] text-tinta"
          >
            <option value="1">T1</option>
            <option value="2">T2</option>
            <option value="3">T3</option>
            <option value="4">T4</option>
          </select>
        </label>
        <button
          type="button"
          disabled={loading}
          onClick={cargar}
          className="h-12 rounded-lg bg-verde px-6 font-semibold text-white disabled:opacity-40"
        >
          {loading ? 'Cargando…' : 'Consultar'}
        </button>
      </div>
      {error ? (
        <p className="text-sm text-rojo" role="alert">
          {error}
        </p>
      ) : null}
      {data ? (
        <div className="rounded-xl border border-linea bg-hoja p-4">
          <p className="text-[15px] font-semibold text-tinta">
            {data.periodo?.desde} → {data.periodo?.hasta}
          </p>
          <p className="mt-2 text-[15px] text-tinta">
            Base total: {Number(data.ventas?.base_imponible_total || 0).toFixed(2)} €
          </p>
          <p className="text-[15px] text-tinta">
            Cuota IVA total: {Number(data.ventas?.cuota_iva_total || 0).toFixed(2)} €
          </p>
          <ul className="mt-3 space-y-1 text-sm text-suave">
            {(data.ventas?.desglose_iva || []).map((d) => (
              <li key={d.iva_porcentaje}>
                IVA {d.iva_porcentaje}% — base {Number(d.base_imponible).toFixed(2)} € /
                cuota {Number(d.cuota_iva).toFixed(2)} €
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-suave">
            Compras (facturas): {data.compras?.num_facturas || 0} · total{' '}
            {Number(data.compras?.total_facturas || 0).toFixed(2)} €
          </p>
        </div>
      ) : null}
    </div>
  )
}
