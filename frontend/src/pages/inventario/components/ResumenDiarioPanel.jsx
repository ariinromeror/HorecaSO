import Loader from '../../../components/shared/Loader'
import { SURFACE_APPCC } from '../appccConstants'

export default function ResumenDiarioPanel({
  errorResumen,
  loadingResumen,
  resumen,
}) {
  const pct = resumen != null ? Number(resumen.porcentaje_conformidad) : null
  const pctOk = pct != null && !Number.isNaN(pct) && pct >= 90

  return (
    <section className="mb-6">
      {errorResumen ? (
        <p className="mb-2 text-sm text-rojo">
          {errorResumen}
        </p>
      ) : null}
      {loadingResumen && !resumen ? (
        <Loader />
      ) : resumen ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3">
          <div className={`${SURFACE_APPCC} p-3`}>
            <p className="text-xs text-suave">
              Total registros hoy
            </p>
            <p className="mt-1 text-xl font-bold text-tinta">
              {resumen.total_registros ?? 0}
            </p>
          </div>
          <div className={`${SURFACE_APPCC} p-3`}>
            <p className="text-xs text-suave">
              Conformes
            </p>
            <p className="mt-1 text-xl font-bold text-verde">
              {resumen.conformes ?? 0}
            </p>
          </div>
          <div className={`${SURFACE_APPCC} p-3`}>
            <p className="text-xs text-suave">
              No conformes
            </p>
            <p className="mt-1 text-xl font-bold text-rojo">
              {resumen.no_conformes ?? 0}
            </p>
          </div>
          <div className={`${SURFACE_APPCC} p-3`}>
            <p className="text-xs text-suave">
              % Conformidad
            </p>
            <p
              className={`mt-1 text-xl font-bold ${
                pctOk
                  ? 'text-verde'
                  : 'text-rojo'
              }`}
            >
              {pct != null && !Number.isNaN(pct)
                ? `${pct.toFixed(2)} %`
                : '—'}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  )
}
