import Loader from '../../../components/shared/Loader'
import DesglosePanel from './DesglosePanel'
import { MESES } from '../constants'

export default function NominaDetalleModal({
  modalNomina,
  loadingDetalle,
  detalleModal,
  cerrarModal,
  nombreEmpleado,
}) {
  if (!modalNomina) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-tinta/60 p-0 sm:items-center sm:p-4"
      role="presentation"
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-xl border border-linea bg-hoja p-5 sm:rounded-xl"
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-tinta">
            Detalle nómina
          </h2>
          <button
            type="button"
            onClick={cerrarModal}
            className="rounded-lg px-3 py-2 text-xs text-suave"
          >
            Cerrar
          </button>
        </div>
        {loadingDetalle ? (
          <Loader />
        ) : detalleModal ? (
          <DesglosePanel
            titulo={`Nómina ${MESES[(detalleModal.mes || modalNomina.mes) - 1]} ${detalleModal.anio || modalNomina.anio} — ${detalleModal.empleado?.nombre_empleado || nombreEmpleado(detalleModal.empleado_id || modalNomina.empleado_id)}`}
            desglose={null}
            nominaBase={detalleModal}
          />
        ) : null}
      </div>
    </div>
  )
}
