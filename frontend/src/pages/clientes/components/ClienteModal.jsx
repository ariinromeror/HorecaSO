import {
  ALERGENOS,
  BTN_PRIMARY,
  BTN_SECONDARY,
  INPUT,
  SURFACE,
  TEXTAREA,
} from '../constants'

export default function ClienteModal({
  modalCliente,
  modalClienteError,
  formCliente,
  setFormCliente,
  savingCliente,
  cerrarModalCliente,
  guardarCliente,
  toggleAlergeno,
}) {
  if (!modalCliente) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-tinta/60 p-4">
      <div
        className={`${SURFACE} max-h-[92vh] w-full max-w-2xl overflow-y-auto p-6 shadow-xl`}
      >
        <h2 className="mb-4 text-lg font-bold text-tinta">
          {modalCliente.modo === 'nuevo' ? 'Nuevo cliente' : 'Editar cliente'}
        </h2>
        {modalClienteError ? (
          <p className="mb-3 text-sm text-rojo">
            {modalClienteError}
          </p>
        ) : null}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm text-suave">
              Nombre *
            </label>
            <input
              type="text"
              value={formCliente.nombre}
              onChange={(e) =>
                setFormCliente((f) => ({ ...f, nombre: e.target.value }))
              }
              className={INPUT}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-suave">
              Email
            </label>
            <input
              type="email"
              value={formCliente.email}
              onChange={(e) =>
                setFormCliente((f) => ({ ...f, email: e.target.value }))
              }
              className={INPUT}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-suave">
              Teléfono
            </label>
            <input
              type="tel"
              value={formCliente.telefono}
              onChange={(e) =>
                setFormCliente((f) => ({ ...f, telefono: e.target.value }))
              }
              className={INPUT}
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm text-suave">
              Fecha de nacimiento
            </label>
            <input
              type="date"
              value={formCliente.fecha_nacimiento}
              onChange={(e) =>
                setFormCliente((f) => ({
                  ...f,
                  fecha_nacimiento: e.target.value,
                }))
              }
              className={INPUT}
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm text-suave">
              Preferencias
            </label>
            <textarea
              value={formCliente.preferencias}
              onChange={(e) =>
                setFormCliente((f) => ({
                  ...f,
                  preferencias: e.target.value,
                }))
              }
              className={TEXTAREA}
              rows={3}
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm text-suave">
              Notas
            </label>
            <textarea
              value={formCliente.notas}
              onChange={(e) =>
                setFormCliente((f) => ({ ...f, notas: e.target.value }))
              }
              className={TEXTAREA}
              rows={3}
            />
          </div>
          <div className="md:col-span-2">
            <p className="mb-2 text-sm font-semibold text-tinta">
              Alérgenos
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ALERGENOS.map((a) => (
                <label
                  key={a.slug}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-linea bg-fondo px-3 py-2"
                >
                  <input
                    type="checkbox"
                    checked={formCliente.alergenos.has(a.slug)}
                    onChange={() => toggleAlergeno(a.slug)}
                    className="h-4 w-4 rounded border-linea text-verde focus:ring-verde"
                  />
                  <span className="text-[15px] text-tinta">
                    {a.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={cerrarModalCliente}
            disabled={savingCliente}
            className={`${BTN_SECONDARY} w-full sm:w-auto`}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={guardarCliente}
            disabled={savingCliente}
            className={`${BTN_PRIMARY} w-full sm:w-auto`}
          >
            {savingCliente ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  )
}
