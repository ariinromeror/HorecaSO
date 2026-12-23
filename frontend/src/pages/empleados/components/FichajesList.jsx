import EmptyState from '../../../components/shared/EmptyState'
import Loader from '../../../components/shared/Loader'
import {
  FICHAJES_INPUT,
  FICHAJES_SELECT,
  FICHAJES_SURFACE,
} from '../constants'

export default function FichajesList({
  empleados,
  fechaHistorial,
  setFechaHistorial,
  empleadoHistorial,
  setEmpleadoHistorial,
  errorHist,
  turnosForbidden,
  loadingHist,
  turnosHistorial,
  formatHora,
  formatHoras,
  fechaTurnoISO,
}) {
  return (
    <section className={FICHAJES_SURFACE}>
      <div className="border-b border-linea p-4 md:p-6">
        <h2 className="mb-4 text-lg font-semibold text-tinta">
          Historial de turnos
        </h2>
        <div className="flex min-w-0 flex-col gap-3 overflow-x-auto md:flex-row md:flex-wrap md:items-end">
          <label className="min-w-0 w-full flex-1 text-[15px] text-tinta md:min-w-[12rem]">
            Empleado
            <select
              value={empleadoHistorial}
              onChange={(e) => setEmpleadoHistorial(e.target.value)}
              className={`${FICHAJES_SELECT} mt-1`}
            >
              <option value="">Todos</option>
              {empleados.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre_empleado || e.nombre_completo || e.id}
                </option>
              ))}
            </select>
          </label>
          <label className="w-full min-w-0 max-w-full text-[15px] text-tinta md:w-48 md:max-w-[12rem]">
            Fecha
            <input
              type="date"
              value={fechaHistorial}
              onChange={(e) => setFechaHistorial(e.target.value)}
              className={`${FICHAJES_INPUT} mt-1`}
            />
          </label>
        </div>
      </div>

      <div className="p-4 md:p-6">
        {errorHist ? (
          <p className="mb-3 text-[15px] text-rojo">
            {errorHist}
          </p>
        ) : null}
        {turnosForbidden && !errorHist ? (
          <p className="mb-3 text-[15px] text-aviso">
            Tu rol no permite ver el historial de turnos (RDL 8/2019 — consulta
            a dirección).
          </p>
        ) : null}

        {loadingHist ? (
          <Loader />
        ) : turnosHistorial.length === 0 ? (
          <EmptyState message="No hay turnos para esta fecha" />
        ) : (
          <>
            <div
              className={`hidden overflow-x-auto md:block ${FICHAJES_SURFACE} border-0`}
            >
              <table className="horeca-body-text w-full min-w-[800px] border-collapse text-left text-[15px]">
                <thead>
                  <tr className="border-b border-linea">
                    <th className="px-3 py-2 font-semibold">Empleado</th>
                    <th className="px-3 py-2 font-semibold">Fecha</th>
                    <th className="px-3 py-2 font-semibold">Entrada</th>
                    <th className="px-3 py-2 font-semibold">Salida</th>
                    <th className="px-3 py-2 font-semibold">Horas</th>
                    <th className="px-3 py-2 font-semibold">Extra</th>
                    <th className="px-3 py-2 font-semibold">Incidencia</th>
                  </tr>
                </thead>
                <tbody>
                  {turnosHistorial.map((t) => {
                    const activo = t.hora_entrada && !t.hora_salida
                    const hx = Number(t.horas_extra || 0)
                    return (
                      <tr
                        key={t.id}
                        className="border-b border-linea"
                      >
                        <td className="px-3 py-2">
                          {t.nombre_empleado || '—'}
                          {activo ? (
                            <span className="ml-2 inline-flex rounded-full bg-toque px-2 py-0.5 text-xs font-medium text-verde">
                              En turno
                            </span>
                          ) : null}
                        </td>
                        <td className="px-3 py-2">
                          {fechaTurnoISO(t) || '—'}
                        </td>
                        <td className="px-3 py-2">
                          {formatHora(t.hora_entrada)}
                        </td>
                        <td className="px-3 py-2">
                          {formatHora(t.hora_salida)}
                        </td>
                        <td className="px-3 py-2">
                          {formatHoras(t.horas_trabajadas)}
                        </td>
                        <td
                          className={`px-3 py-2 font-medium ${
                            hx > 0
                              ? 'text-aviso'
                              : 'text-tinta'
                          }`}
                        >
                          {formatHoras(t.horas_extra)}
                        </td>
                        <td className="px-3 py-2 text-suave">
                          —
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 md:hidden">
              {turnosHistorial.map((t) => {
                const activo = t.hora_entrada && !t.hora_salida
                const hx = Number(t.horas_extra || 0)
                return (
                  <div
                    key={t.id}
                    className="rounded-xl border border-linea bg-fondo p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-tinta">
                        {t.nombre_empleado || '—'}
                      </span>
                      {activo ? (
                        <span className="shrink-0 rounded-full bg-toque px-2 py-0.5 text-xs font-medium text-verde">
                          En turno
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-xs text-suave">
                      {fechaTurnoISO(t)} · Entrada {formatHora(t.hora_entrada)}{' '}
                      · Salida {formatHora(t.hora_salida)}
                    </p>
                    <p className="mt-1 text-[15px] text-tinta">
                      Horas: {formatHoras(t.horas_trabajadas)}
                      <span
                        className={
                          hx > 0
                            ? ' ml-2 font-semibold text-aviso'
                            : ' ml-2'
                        }
                      >
                        Extra: {formatHoras(t.horas_extra)}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-suave">
                      Incidencia: —
                    </p>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
