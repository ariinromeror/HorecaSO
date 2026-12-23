import { Link } from 'react-router-dom'
import { Eye, X } from 'lucide-react'
import Loader from '../../../components/shared/Loader'
import { fechaCortaProveedor } from '../constants'

export default function ProveedorDetalleModal({
  modalDetalle,
  detalleLoading,
  onClose,
}) {
  if (!modalDetalle) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-tinta/60 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-linea bg-hoja shadow-xl">
        <div className="flex items-center justify-between border-b border-linea p-4">
          <h2 className="text-lg font-bold text-tinta">
            {modalDetalle.nombre}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-suave hover:bg-toque"
            aria-label="Cerrar"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>
        <div className="space-y-2 p-4 text-sm text-tinta">
          {detalleLoading ? (
            <Loader />
          ) : (
            <>
              <p>
                <span className="text-suave">
                  NIF:{' '}
                </span>
                {modalDetalle.nif || '—'}
              </p>
              <p>
                <span className="text-suave">
                  Email:{' '}
                </span>
                {modalDetalle.email || '—'}
              </p>
              <p>
                <span className="text-suave">
                  Teléfono:{' '}
                </span>
                {modalDetalle.telefono || '—'}
              </p>
              <p>
                <span className="text-suave">
                  Condiciones:{' '}
                </span>
                {modalDetalle.condiciones_pago || '—'}
              </p>
              <p>
                <span className="text-suave">
                  Entrega:{' '}
                </span>
                {modalDetalle.dias_entrega ?? '—'} días
              </p>
              <h3 className="mt-4 font-semibold text-tinta">
                Últimas facturas
              </h3>
              <ul className="space-y-2">
                {(modalDetalle.facturas_recientes || []).length === 0 ? (
                  <li className="text-suave">
                    Sin facturas recientes
                  </li>
                ) : (
                  (modalDetalle.facturas_recientes || []).map((f) => (
                    <li
                      key={f.id}
                      className="flex justify-between gap-2 rounded-lg border border-linea px-3 py-2"
                    >
                      <span>
                        {fechaCortaProveedor(f.fecha)} ·{' '}
                        {f.numero_factura || 'S/N'}
                      </span>
                      <span className="shrink-0">
                        {f.pagada ? (
                          <span className="text-verde">Pagada</span>
                        ) : (
                          <span className="text-aviso">Pendiente</span>
                        )}
                      </span>
                    </li>
                  ))
                )}
              </ul>
              <Link
                to={`/proveedores/facturas?proveedor_id=${modalDetalle.id}`}
                onClick={onClose}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-verde py-2.5 text-sm font-semibold text-white"
              >
                <Eye size={18} strokeWidth={1.5} />
                Ver todas las facturas
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
