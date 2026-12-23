import { Check } from 'lucide-react'
import CartaModal from './CartaModal'
import { BTN_PRIMARY } from '../constants'

export default function AlergenosModal({
  open,
  editingProducto,
  onClose,
  modalMsg,
  alergenosList,
  alergenosSeleccion,
  toggleAlergeno,
  submitAlergenos,
}) {
  if (!open || !editingProducto) return null
  return (
    <CartaModal
      title={`Alérgenos — ${editingProducto.nombre}`}
      onClose={onClose}
    >
      {modalMsg ? (
        <div
          className={`mb-4 rounded-lg border px-3 py-2 text-sm ${
            modalMsg.type === 'error'
              ? 'border-rojo bg-rojo-fondo text-rojo'
              : 'border-verde bg-toque text-verde'
          }`}
        >
          {modalMsg.text}
        </div>
      ) : null}
      <p className="mb-4 text-sm text-suave">
        Marca los alérgenos que contiene el producto (información al
        consumidor).
      </p>
      <div className="grid max-h-[50vh] grid-cols-1 gap-3 overflow-y-auto sm:grid-cols-2">
        {alergenosList.map((a) => (
          <label
            key={a.id}
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-linea p-3"
          >
            <input
              type="checkbox"
              checked={alergenosSeleccion.some(
                (x) => Number(x) === Number(a.id)
              )}
              onChange={() => toggleAlergeno(a.id)}
              className="h-5 w-5 rounded border-linea text-verde"
            />
            <span className="text-[15px] text-tinta">
              {a.nombre}
            </span>
          </label>
        ))}
      </div>
      {alergenosList.length === 0 ? (
        <p className="mt-4 text-sm text-suave">
          No hay alérgenos en el catálogo. Verifica la base de datos.
        </p>
      ) : null}
      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="h-12 rounded-lg border border-linea px-6 font-semibold"
        >
          Cancelar
        </button>
        <button type="button" onClick={submitAlergenos} className={BTN_PRIMARY}>
          <span className="flex items-center gap-2">
            <Check size={20} strokeWidth={1.5} />
            Guardar alérgenos
          </span>
        </button>
      </div>
    </CartaModal>
  )
}
