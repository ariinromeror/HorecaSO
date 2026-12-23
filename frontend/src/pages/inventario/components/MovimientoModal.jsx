import { Check, X } from 'lucide-react'
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  CARD_BASE,
  ICON_PROPS,
  INPUT,
  TIPOS_MOV_MODAL,
} from '../constants'

export default function MovimientoModal({
  modalMovimiento,
  setModalMovimiento,
  formMovimiento,
  setFormMovimiento,
  submitMovimiento,
  savingMovimiento,
}) {
  if (!modalMovimiento) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-tinta/60 p-4">
      <div
        className={`max-h-[90vh] w-full max-w-md overflow-y-auto p-6 ${CARD_BASE}`}
        role="dialog"
        aria-labelledby="modal-mov-title"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="modal-mov-title"
            className="text-lg font-bold text-tinta"
          >
            Movimiento de stock
          </h2>
          <button
            type="button"
            onClick={() => setModalMovimiento(false)}
            className="rounded-lg p-2 text-suave hover:bg-toque"
            aria-label="Cerrar"
          >
            <X {...ICON_PROPS} className="h-5 w-5" />
          </button>
        </div>
        <p className="mb-4 text-sm text-suave">
          Artículo:{' '}
          <span className="font-semibold text-tinta">
            {modalMovimiento.articulo.nombre}
          </span>
        </p>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-tinta">
              Tipo
            </label>
            <select
              value={formMovimiento.tipo}
              onChange={(e) =>
                setFormMovimiento((f) => ({ ...f, tipo: e.target.value }))
              }
              className={INPUT}
            >
              {TIPOS_MOV_MODAL.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-tinta">
              {formMovimiento.tipo === 'ajuste'
                ? 'Cantidad real (recuento) *'
                : 'Cantidad *'}
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formMovimiento.cantidad}
              onChange={(e) =>
                setFormMovimiento((f) => ({
                  ...f,
                  cantidad: e.target.value,
                }))
              }
              className={INPUT}
            />
            {formMovimiento.tipo === 'ajuste' ? (
              <p className="mt-1 text-sm text-suave">
                Se registra la diferencia con el stock. Si falta, se consume
                FIFO; si sobra, se crea un lote.
              </p>
            ) : null}
            {formMovimiento.tipo === 'salida' ||
            formMovimiento.tipo === 'merma' ? (
              <p className="mt-1 text-sm text-suave">
                Se descuenta por FIFO (el lote que caduca antes). Sin stock
                suficiente no se registra.
              </p>
            ) : null}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-tinta">
              Motivo
            </label>
            <input
              value={formMovimiento.motivo}
              onChange={(e) =>
                setFormMovimiento((f) => ({ ...f, motivo: e.target.value }))
              }
              className={INPUT}
            />
          </div>
          {formMovimiento.tipo === 'entrada' ? (
            <>
              <div>
                <label className="mb-1 block text-sm font-medium text-tinta">
                  Actualizar coste unitario (opcional)
                </label>
                <input
                  type="number"
                  step="0.0001"
                  min="0"
                  value={formMovimiento.coste_unitario}
                  onChange={(e) =>
                    setFormMovimiento((f) => ({
                      ...f,
                      coste_unitario: e.target.value,
                    }))
                  }
                  className={INPUT}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-tinta">
                  Caducidad (opcional)
                </label>
                <input
                  type="date"
                  value={formMovimiento.fecha_caducidad || ''}
                  onChange={(e) =>
                    setFormMovimiento((f) => ({
                      ...f,
                      fecha_caducidad: e.target.value,
                    }))
                  }
                  className={INPUT}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-tinta">
                  Número de lote (opcional)
                </label>
                <input
                  value={formMovimiento.numero_lote || ''}
                  onChange={(e) =>
                    setFormMovimiento((f) => ({
                      ...f,
                      numero_lote: e.target.value,
                    }))
                  }
                  className={INPUT}
                />
              </div>
            </>
          ) : null}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setModalMovimiento(false)}
            className={BTN_SECONDARY}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={submitMovimiento}
            disabled={savingMovimiento}
            className={BTN_PRIMARY}
          >
            <Check {...ICON_PROPS} className="h-5 w-5" />
            Confirmar
          </button>
        </div>
      </div>
    </div>
  )
}
