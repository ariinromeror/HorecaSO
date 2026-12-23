import { Check, Plus, X } from 'lucide-react'
import {
  INPUT_COBR,
  METODOS_DIVISION,
  SELECT_METODO_PARTE,
  formatEuro,
  labelMetodoPago,
} from '../constants'

export default function CobroDivisionForm({
  ticket,
  lineas,
  totalPagado,
  pendienteDivision,
  importePago,
  setImportePago,
  rellenarPendiente,
  metodoPagoDivision,
  setMetodoPagoDivision,
  loadingPago,
  handleAnadirPagoDivision,
  numPartesInput,
  setNumPartesInput,
  handleDividirRestanteEnPartes,
  borradorPartesPagos,
  setBorradorPartesPagos,
  handleConfirmarPartesPagos,
  pagosRegistrados,
  handleEliminarPagoDivision,
  handleCompletarDivision,
  setModoDivision,
  setDivisionError,
}) {
  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-linea bg-campo p-3">
        <p className="text-lg font-bold text-tinta">
          Total: {formatEuro(ticket?.total)}
        </p>
        <p className="mt-1 text-sm font-semibold text-verde">
          Pagado: {formatEuro(totalPagado)}
        </p>
        <p
          className={`mt-1 text-sm font-semibold ${
            pendienteDivision > 0
              ? 'text-verde'
              : 'text-verde'
          }`}
        >
          Pendiente: {formatEuro(pendienteDivision)}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Importe..."
            value={importePago}
            onChange={(e) => setImportePago(e.target.value)}
            className={INPUT_COBR}
          />
          <button
            type="button"
            onClick={rellenarPendiente}
            disabled={pendienteDivision <= 0}
            className="h-10 shrink-0 rounded-lg border border-verde bg-toque px-2 text-xs font-semibold text-verde disabled:opacity-40"
          >
            Pendiente
          </button>
        </div>
        <select
          value={metodoPagoDivision}
          onChange={(e) =>
            setMetodoPagoDivision(e.target.value)
          }
          className={INPUT_COBR}
        >
          {METODOS_DIVISION.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={loadingPago || !lineas.length}
          onClick={handleAnadirPagoDivision}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-verde text-sm font-bold text-white transition-colors active:bg-verde-fuerte hover:bg-verde-fuerte disabled:opacity-40"
        >
          <Plus size={18} strokeWidth={1.5} />
          Añadir pago
        </button>
      </div>

      <div className="rounded-lg border border-linea bg-campo p-3">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-suave">
          Dividir restante en partes
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm text-tinta">
            <span className="text-suave">
              ¿En cuántas partes?
            </span>
            <input
              type="number"
              min={2}
              max={20}
              value={numPartesInput}
              onChange={(e) => setNumPartesInput(e.target.value)}
              className={INPUT_COBR}
            />
          </label>
          <button
            type="button"
            disabled={
              loadingPago ||
              pendienteDivision <= 0 ||
              !lineas.length
            }
            onClick={handleDividirRestanteEnPartes}
            className="h-10 shrink-0 rounded-lg border border-verde bg-toque px-3 text-sm font-semibold text-verde disabled:opacity-40"
          >
            Dividir restante
          </button>
        </div>

        {borradorPartesPagos?.length ? (
          <div className="mt-3 space-y-2 border-t border-linea pt-3">
            {borradorPartesPagos.map((row, idx) => (
              <div
                key={`parte-${idx}`}
                className="flex flex-col gap-2 rounded-md bg-hoja/80 p-2 sm:flex-row sm:items-center sm:gap-3"
              >
                <span className="shrink-0 text-sm font-medium text-tinta">
                  Persona {row.persona}: {formatEuro(row.importe)}
                </span>
                <div className="min-w-0 w-full flex-1 sm:min-w-[10rem]">
                  <select
                    value={row.metodo_pago}
                    onChange={(e) => {
                      const v = e.target.value
                      setBorradorPartesPagos((prev) =>
                        prev
                          ? prev.map((r, i) =>
                              i === idx
                                ? { ...r, metodo_pago: v }
                                : r
                            )
                          : prev
                      )
                    }}
                    className={SELECT_METODO_PARTE}
                    aria-label={`Método de pago persona ${row.persona}`}
                  >
                    {METODOS_DIVISION.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
            <button
              type="button"
              disabled={loadingPago}
              onClick={handleConfirmarPartesPagos}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-verde text-sm font-bold text-white transition-colors hover:bg-verde-fuerte disabled:opacity-40"
            >
              <Check size={18} strokeWidth={1.5} />
              Confirmar todos
            </button>
          </div>
        ) : null}
      </div>

      {pagosRegistrados.length > 0 ? (
        <ul className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-linea p-2">
          {pagosRegistrados.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between gap-2 rounded-md bg-campo px-2 py-1.5 text-sm"
            >
              <span className="min-w-0 truncate text-tinta">
                {formatEuro(p.importe)} —{' '}
                {labelMetodoPago(p.metodo_pago)}
              </span>
              <button
                type="button"
                onClick={() => handleEliminarPagoDivision(p.id)}
                disabled={loadingPago}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-rojo hover:bg-rojo-fondo disabled:opacity-40"
                aria-label="Eliminar pago"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {pendienteDivision <= 0 && pagosRegistrados.length > 0 ? (
        <button
          type="button"
          onClick={handleCompletarDivision}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-verde bg-toque text-sm font-bold text-verde"
        >
          <Check size={18} strokeWidth={1.5} />
          Cobro completado — Sala
        </button>
      ) : null}

      {pagosRegistrados.length === 0 ? (
        <button
          type="button"
          onClick={() => {
            setModoDivision(false)
            setDivisionError('')
          }}
          className="h-10 w-full rounded-lg border border-linea text-sm font-medium text-suave hover:bg-toque"
        >
          Cancelar división
        </button>
      ) : null}
    </div>
  )
}
