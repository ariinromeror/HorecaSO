import { AlertTriangle, Edit, Save, X } from 'lucide-react'
import RecetaDetalleIngredientesSection from '../RecetaDetalleIngredientesSection'
import { BTN_PRIMARY, INPUT } from '../constants'
import {
  formatEuro,
  precioVentaSugerido,
  readPctCosteVenta,
} from '../recetasUtils'
import { semaforoMeta } from '../semaforoMeta'

export default function RecetaDetalleModal({
  open,
  onClose,
  recetaDetalle,
  modalError,
  loadingDetalle,
  articulos,
  reloadCoste,
  onBulkAddIngredientes,
  onUpdateIngrediente,
  onDeleteIngrediente,
  savingBulk,
  savingIngredienteId,
  instruccionesDraft,
  setInstruccionesDraft,
  savingInstrucciones,
  onGuardarInstrucciones,
}) {
  if (!open) return null

  const pctRef = readPctCosteVenta()
  const costeModal = recetaDetalle
    ? Number(recetaDetalle.coste_total ?? recetaDetalle.coste ?? 0)
    : 0
  const pvpSugeridoModal =
    recetaDetalle &&
    !recetaDetalle.es_elaboracion &&
    costeModal > 0
      ? precioVentaSugerido(costeModal, pctRef)
      : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-tinta/60 p-4">
      <div
        className="absolute inset-0"
        role="presentation"
        onClick={onClose}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
      />
      <div
        className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-linea bg-hoja p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-tinta">
                {recetaDetalle?.producto_nombre || 'Receta'}
              </h2>
              {recetaDetalle?.semaforo ? (
                <span
                  className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${semaforoMeta(recetaDetalle.semaforo).badge}`}
                >
                  {semaforoMeta(recetaDetalle.semaforo).label}
                </span>
              ) : null}
            </div>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-suave">
              <span>
                Precio venta:{' '}
                <strong className="text-tinta">
                  {recetaDetalle?.precio_venta != null
                    ? formatEuro(recetaDetalle.precio_venta)
                    : '—'}
                </strong>
              </span>
              <span>
                Coste total:{' '}
                <strong className="text-tinta">
                  {formatEuro(
                    recetaDetalle?.coste_total ?? recetaDetalle?.coste
                  )}
                </strong>
              </span>
              {pvpSugeridoModal != null ? (
                <span title="Según % coste/venta guardado en este navegador">
                  PVP sugerido ({pctRef}%):{' '}
                  <strong className="text-tinta">
                    {formatEuro(pvpSugeridoModal)}
                  </strong>
                </span>
              ) : null}
              <span>
                Margen:{' '}
                <strong
                  className={
                    recetaDetalle?.semaforo
                      ? semaforoMeta(recetaDetalle.semaforo).text
                      : ''
                  }
                >
                  {recetaDetalle?.margen_porcentaje != null
                    ? `${Number(recetaDetalle.margen_porcentaje).toFixed(2)}%`
                    : '—'}
                </strong>
              </span>
              <span>
                Rendimiento:{' '}
                <strong className="text-tinta">
                  {Number(recetaDetalle?.rendimiento) > 0
                    ? Number(recetaDetalle.rendimiento).toFixed(2)
                    : '—'}{' '}
                  raciones / preparación
                </strong>
              </span>
              <span
                title="Coste total de ingredientes dividido entre el rendimiento de la receta."
              >
                Coste estimado por ración:{' '}
                <strong className="text-verde">
                  {(() => {
                    const rd = Number(recetaDetalle?.rendimiento) || 0
                    const ct = Number(
                      recetaDetalle?.coste_total ??
                        recetaDetalle?.coste
                    )
                    if (rd <= 0 || Number.isNaN(ct)) return '—'
                    return formatEuro(ct / rd)
                  })()}
                </strong>
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-suave hover:bg-toque"
            aria-label="Cerrar"
          >
            <X size={22} strokeWidth={1.5} />
          </button>
        </div>

        {modalError ? (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-rojo bg-rojo-fondo p-3 text-sm text-rojo">
            <AlertTriangle size={18} strokeWidth={1.5} />
            {modalError}
          </div>
        ) : null}

        {loadingDetalle ? (
          <p className="text-suave">Cargando…</p>
        ) : recetaDetalle ? (
          <>
            <RecetaDetalleIngredientesSection
              recetaDetalle={recetaDetalle}
              articulos={articulos}
              onReloadCoste={reloadCoste}
              onBulkAddIngredientes={onBulkAddIngredientes}
              onUpdateIngrediente={onUpdateIngrediente}
              onDeleteIngrediente={onDeleteIngrediente}
              savingBulk={savingBulk}
              savingIngredienteId={savingIngredienteId}
            />

            <div>
              <h4 className="mb-2 flex items-center gap-2 text-lg font-semibold">
                <Edit size={20} strokeWidth={1.5} className="text-verde" />
                Instrucciones
              </h4>
              <textarea
                value={instruccionesDraft}
                onChange={(e) => setInstruccionesDraft(e.target.value)}
                rows={5}
                className={`${INPUT} mb-3 resize-y`}
                placeholder="Pasos de elaboración…"
              />
              <button
                type="button"
                disabled={savingInstrucciones}
                onClick={onGuardarInstrucciones}
                className={`flex items-center gap-2 ${BTN_PRIMARY}`}
              >
                <Save size={20} strokeWidth={1.5} />
                Guardar instrucciones
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}
