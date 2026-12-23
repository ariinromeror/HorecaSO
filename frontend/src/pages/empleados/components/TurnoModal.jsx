import {
  CUADRANTE_BTN_PRIMARY,
  CUADRANTE_BTN_SECONDARY,
  CUADRANTE_INPUT,
  CUADRANTE_SELECT,
  PUESTO_OPTIONS,
} from '../constants'

export default function TurnoModal({
  modalAdd,
  modalForm,
  setModalForm,
  modalErr,
  cerrarModal,
  guardarModalLocal,
  nombreEmpleado,
}) {
  if (!modalAdd) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-tinta/60 p-0 sm:items-center sm:p-4"
      role="presentation"
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-xl border border-linea bg-hoja p-5 sm:rounded-xl"
        role="dialog"
        aria-modal="true"
      >
        <h2 className="mb-4 text-lg font-bold text-tinta">
          Añadir turno
        </h2>
        <div className="mb-3 text-[15px] text-suave">
          <p>
            <span className="font-medium text-tinta">
              Empleado:
            </span>{' '}
            {nombreEmpleado(modalAdd.empleado_id)}
          </p>
          <p className="mt-1">
            <span className="font-medium text-tinta">
              Fecha:
            </span>{' '}
            {modalAdd.fecha.split('-').reverse().join('/')}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3">
          <label className="flex flex-col gap-1 text-[15px]">
            <span className="text-tinta">
              Hora inicio
            </span>
            <input
              type="time"
              value={modalForm.hora_inicio}
              onChange={(e) =>
                setModalForm((f) => ({
                  ...f,
                  hora_inicio: e.target.value,
                }))
              }
              className={CUADRANTE_INPUT}
            />
          </label>
          <label className="flex flex-col gap-1 text-[15px]">
            <span className="text-tinta">
              Hora fin
            </span>
            <input
              type="time"
              value={modalForm.hora_fin}
              onChange={(e) =>
                setModalForm((f) => ({ ...f, hora_fin: e.target.value }))
              }
              className={CUADRANTE_INPUT}
            />
          </label>
          <label className="flex flex-col gap-1 text-[15px]">
            <span className="text-tinta">
              Puesto
            </span>
            <select
              value={modalForm.puesto}
              onChange={(e) =>
                setModalForm((f) => ({ ...f, puesto: e.target.value }))
              }
              className={CUADRANTE_SELECT}
            >
              {PUESTO_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {modalErr ? (
          <p className="mt-3 text-xs text-rojo">
            {modalErr}
          </p>
        ) : null}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={cerrarModal}
            className={CUADRANTE_BTN_SECONDARY}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={guardarModalLocal}
            className={CUADRANTE_BTN_PRIMARY}
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  )
}
