import EmptyState from '../../../components/shared/EmptyState'
import Loader from '../../../components/shared/Loader'
import {
  BTN_PRIMARY,
  INPUT,
  SURFACE,
  badgeListaClass,
  minutosTranscurridos,
} from '../constants'

export default function ListaEsperaPanel({
  listaTick,
  formLista,
  setFormLista,
  anadirLista,
  addingLista,
  errorLista,
  loadingLista,
  lista,
  patchingListaId,
  patchListaEstado,
}) {
  return (
    <>
      <span className="sr-only" aria-live="polite">
        {listaTick}
      </span>
      <div
        className={`${SURFACE} mb-6 p-4`}
      >
        <p className="mb-3 text-sm font-semibold text-suave">
          Añadir a lista de espera
        </p>
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end">
          <div className="min-w-0 flex-1 lg:max-w-[200px]">
            <input
              type="text"
              placeholder="Nombre"
              value={formLista.nombre_cliente}
              onChange={(e) =>
                setFormLista((f) => ({
                  ...f,
                  nombre_cliente: e.target.value,
                }))
              }
              className={INPUT}
            />
          </div>
          <div className="min-w-0 flex-1 lg:max-w-[160px]">
            <input
              type="tel"
              placeholder="Teléfono"
              value={formLista.telefono}
              onChange={(e) =>
                setFormLista((f) => ({ ...f, telefono: e.target.value }))
              }
              className={INPUT}
            />
          </div>
          <div className="w-full sm:w-28">
            <input
              type="number"
              min={1}
              placeholder="Pers."
              value={formLista.num_personas}
              onChange={(e) =>
                setFormLista((f) => ({
                  ...f,
                  num_personas: e.target.value,
                }))
              }
              className={INPUT}
            />
          </div>
          <div className="w-full sm:w-36">
            <input
              type="number"
              min={0}
              placeholder="Min. estimados"
              value={formLista.tiempo_estimado}
              onChange={(e) =>
                setFormLista((f) => ({
                  ...f,
                  tiempo_estimado: e.target.value,
                }))
              }
              className={INPUT}
            />
          </div>
          <button
            type="button"
            onClick={anadirLista}
            disabled={addingLista}
            className={`${BTN_PRIMARY} w-full lg:w-auto`}
          >
            Añadir a lista
          </button>
        </div>
      </div>

      {errorLista ? (
        <p className="mb-4 text-rojo">{errorLista}</p>
      ) : null}

      {loadingLista ? (
        <Loader />
      ) : lista.length === 0 ? (
        <EmptyState message="Lista de espera vacía" />
      ) : (
        <>
          <div className={`hidden md:block ${SURFACE} overflow-x-auto`}>
            <table className="horeca-body-text w-full min-w-[900px] text-left text-[15px]">
              <thead>
                <tr className="border-b border-linea">
                  <th className="px-4 py-3 font-semibold text-suave">
                    Cliente
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Tel
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Personas
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Llegada
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Transcurrido
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Espera estimada
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Estado
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {lista.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-linea"
                  >
                    <td className="px-4 py-3 font-medium">
                      {row.nombre_cliente}
                    </td>
                    <td className="px-4 py-3">{row.telefono}</td>
                    <td className="px-4 py-3">{row.num_personas}</td>
                    <td className="px-4 py-3 text-sm">
                      {row.hora_llegada
                        ? new Date(row.hora_llegada).toLocaleString('es-ES', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {minutosTranscurridos(row.hora_llegada)}
                    </td>
                    <td className="px-4 py-3">
                      {row.tiempo_estimado != null
                        ? `${row.tiempo_estimado} min`
                        : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeListaClass(row.estado)}`}
                      >
                        {row.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={patchingListaId === row.id}
                          onClick={() => patchListaEstado(row.id, 'avisado')}
                          className="h-12 min-h-[48px] rounded-lg bg-verde px-3 text-sm font-semibold text-white hover:bg-verde-fuerte disabled:opacity-40"
                        >
                          Avisar
                        </button>
                        <button
                          type="button"
                          disabled={patchingListaId === row.id}
                          onClick={() => patchListaEstado(row.id, 'sentado')}
                          className="h-12 min-h-[48px] rounded-lg bg-verde px-3 text-sm font-semibold text-white hover:bg-verde-fuerte disabled:opacity-40"
                        >
                          Sentar
                        </button>
                        <button
                          type="button"
                          disabled={patchingListaId === row.id}
                          onClick={() =>
                            patchListaEstado(row.id, 'cancelado')
                          }
                          className="h-12 min-h-[48px] rounded-lg bg-rojo px-3 text-sm font-semibold text-white hover:bg-rojo-fuerte disabled:opacity-40"
                        >
                          Cancelar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {lista.map((row) => (
              <div key={row.id} className={`${SURFACE} p-4`}>
                <div className="mb-2 flex items-start justify-between gap-2">
                  <p className="text-lg font-bold">{row.nombre_cliente}</p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeListaClass(row.estado)}`}
                  >
                    {row.estado}
                  </span>
                </div>
                <p className="text-sm text-suave">
                  {row.telefono} · {row.num_personas} pers.
                </p>
                <p className="mt-1 text-sm">
                  Llegada:{' '}
                  {row.hora_llegada
                    ? new Date(row.hora_llegada).toLocaleString('es-ES')
                    : '—'}
                </p>
                <p className="text-sm text-verde">
                  Esperando: {minutosTranscurridos(row.hora_llegada)}
                </p>
                {row.tiempo_estimado != null ? (
                  <p className="text-sm text-suave">
                    Estimado: {row.tiempo_estimado} min
                  </p>
                ) : null}
                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={patchingListaId === row.id}
                    onClick={() => patchListaEstado(row.id, 'avisado')}
                    className={`${BTN_PRIMARY} w-full`}
                  >
                    Avisar
                  </button>
                  <button
                    type="button"
                    disabled={patchingListaId === row.id}
                    onClick={() => patchListaEstado(row.id, 'sentado')}
                    className="h-12 w-full rounded-lg bg-verde font-semibold text-white hover:bg-verde-fuerte disabled:opacity-40"
                  >
                    Sentar
                  </button>
                  <button
                    type="button"
                    disabled={patchingListaId === row.id}
                    onClick={() => patchListaEstado(row.id, 'cancelado')}
                    className="h-12 w-full rounded-lg bg-rojo font-semibold text-white hover:bg-rojo-fuerte disabled:opacity-40"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  )
}
