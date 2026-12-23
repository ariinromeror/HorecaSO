import { DollarSign, Pencil } from 'lucide-react'
import EmptyState from '../../../components/shared/EmptyState'
import Loader from '../../../components/shared/Loader'
import {
  EMPLEADOS_BTN_PRIMARY,
  EMPLEADOS_INPUT,
  EMPLEADOS_SELECT,
  EMPLEADOS_SURFACE,
  formatEuroEmpleado,
} from '../constants'

export default function EmpleadosTable({
  loading,
  empleados,
  error,
  buscarInput,
  setBuscarInput,
  filtroActivo,
  setFiltroActivo,
  filtroCargo,
  setFiltroCargo,
  cargosUnicos,
  abrirEditar,
}) {
  return (
    <>
      {error ? (
        <p className="mb-4 text-[15px] text-rojo">
          {error}
        </p>
      ) : null}

      <div
        className={`mb-6 flex min-w-0 flex-col gap-3 md:flex-row md:flex-wrap md:items-center ${EMPLEADOS_SURFACE} p-4`}
      >
        <input
          type="search"
          value={buscarInput}
          onChange={(e) => setBuscarInput(e.target.value)}
          placeholder="Buscar…"
          className={`${EMPLEADOS_INPUT} min-h-[48px] flex-1 md:min-w-[200px]`}
          aria-label="Buscar empleados"
        />
        <select
          value={filtroActivo}
          onChange={(e) => setFiltroActivo(e.target.value)}
          className={`${EMPLEADOS_SELECT} min-h-[48px] md:w-44`}
          aria-label="Filtrar por estado"
        >
          <option value="todos">Todos los estados</option>
          <option value="activo">Activos</option>
          <option value="inactivo">Inactivos</option>
        </select>
        <select
          value={filtroCargo}
          onChange={(e) => setFiltroCargo(e.target.value)}
          className={`${EMPLEADOS_SELECT} min-h-[48px] md:w-56`}
          aria-label="Filtrar por cargo"
        >
          <option value="">Todos los cargos</option>
          {cargosUnicos.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : empleados.length === 0 ? (
        <EmptyState message="No hay empleados con los filtros actuales" />
      ) : (
        <>
          <div className={`hidden overflow-x-auto md:block ${EMPLEADOS_SURFACE}`}>
            <table className="horeca-body-text w-full min-w-[720px] border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-b border-linea">
                  <th className="px-4 py-3 font-semibold text-tinta">
                    Empleado
                  </th>
                  <th className="px-4 py-3 font-semibold text-tinta">
                    DNI
                  </th>
                  <th className="px-4 py-3 font-semibold text-tinta">
                    Contrato
                  </th>
                  <th className="px-4 py-3 font-semibold text-tinta">
                    Jornada
                  </th>
                  <th className="px-4 py-3 font-semibold text-tinta">
                    Salario bruto
                  </th>
                  <th className="px-4 py-3 font-semibold text-tinta">
                    Estado
                  </th>
                  <th className="px-4 py-3 font-semibold text-tinta">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {empleados.map((e) => (
                  <tr
                    key={e.id}
                    className="border-b border-linea"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-tinta">
                        {e.nombre_empleado || '—'}
                      </div>
                      <div className="text-sm text-suave">
                        {e.cargo || '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-tinta">
                      {e.dni || '—'}
                    </td>
                    <td className="px-4 py-3 text-tinta">
                      {e.contrato || '—'}
                    </td>
                    <td className="px-4 py-3 text-tinta">
                      {e.jornada_horas != null ? `${e.jornada_horas} h` : '—'}
                    </td>
                    <td className="px-4 py-3 text-tinta">
                      {formatEuroEmpleado(e.salario_bruto_mensual)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          e.activo
                            ? 'inline-flex rounded-full bg-toque px-2.5 py-0.5 text-sm font-medium text-verde'
                            : 'inline-flex rounded-full bg-rojo-fondo px-2.5 py-0.5 text-sm font-medium text-rojo'
                        }
                      >
                        {e.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => abrirEditar(e)}
                        className="inline-flex h-12 min-h-[48px] w-12 items-center justify-center rounded-lg border border-linea text-verde"
                        aria-label={`Editar ${e.nombre_empleado || 'empleado'}`}
                      >
                        <Pencil size={18} strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {empleados.map((e) => (
              <div
                key={e.id}
                className={`${EMPLEADOS_SURFACE} flex flex-col gap-3 p-4`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-lg font-semibold text-tinta">
                    {e.nombre_empleado || '—'}
                  </div>
                  <span
                    className={
                      e.activo
                        ? 'shrink-0 rounded-full bg-toque px-2.5 py-0.5 text-xs font-medium text-verde'
                        : 'shrink-0 rounded-full bg-rojo-fondo px-2.5 py-0.5 text-xs font-medium text-rojo'
                    }
                  >
                    {e.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                <p className="text-sm text-suave">
                  {[e.cargo, e.contrato].filter(Boolean).join(' · ') || '—'}
                </p>
                <div className="flex items-center gap-2 text-tinta">
                  <DollarSign
                    size={20}
                    strokeWidth={1.5}
                    className="text-verde"
                  />
                  <span className="font-medium">
                    {formatEuroEmpleado(e.salario_bruto_mensual)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => abrirEditar(e)}
                  className={EMPLEADOS_BTN_PRIMARY}
                >
                  <Pencil size={18} strokeWidth={1.5} />
                  Editar
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  )
}
