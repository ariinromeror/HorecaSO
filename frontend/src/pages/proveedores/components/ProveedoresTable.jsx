import { Link } from 'react-router-dom'
import { Edit, FileText, Search, Trash2 } from 'lucide-react'
import EmptyState from '../../../components/shared/EmptyState'
import Loader from '../../../components/shared/Loader'
import { INPUT_PROVEEDOR } from '../constants'

export default function ProveedoresTable({
  buscarInput,
  setBuscarInput,
  soloActivos,
  setSoloActivos,
  loading,
  error,
  proveedores,
  puedeEscribir,
  abrirDetalle,
  setModalProveedor,
  handleDesactivar,
}) {
  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-suave"
            size={18}
            strokeWidth={1.5}
          />
          <input
            type="search"
            value={buscarInput}
            onChange={(e) => setBuscarInput(e.target.value)}
            placeholder="Buscar por nombre..."
            className={`${INPUT_PROVEEDOR} pl-10`}
          />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-tinta">
          <input
            type="checkbox"
            checked={soloActivos}
            onChange={(e) => setSoloActivos(e.target.checked)}
            className="h-4 w-4 rounded border-linea"
          />
          Solo activos
        </label>
      </div>

      {error ? (
        <div className="mb-4 text-sm text-rojo">
          {error}
        </div>
      ) : null}

      {loading ? (
        <Loader />
      ) : proveedores.length === 0 ? (
        <EmptyState message="No hay proveedores" />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-xl border border-linea bg-hoja shadow-sm md:block">
            <table className="horeca-body-text w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-linea">
                  <th className="px-4 py-3 font-semibold text-suave">
                    Nombre
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    NIF
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Email
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Teléfono
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Condiciones pago
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Días entrega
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
                {proveedores.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-linea"
                  >
                    <td className="px-4 py-2">
                      <button
                        type="button"
                        onClick={() => abrirDetalle(p)}
                        className="text-left font-medium text-verde hover:underline"
                      >
                        {p.nombre}
                      </button>
                    </td>
                    <td className="px-4 py-2 text-tinta">
                      {p.nif || '—'}
                    </td>
                    <td className="px-4 py-2 text-tinta">
                      {p.email || '—'}
                    </td>
                    <td className="px-4 py-2 text-tinta">
                      {p.telefono || '—'}
                    </td>
                    <td className="max-w-[140px] truncate px-4 py-2 text-tinta">
                      {p.condiciones_pago || '—'}
                    </td>
                    <td className="px-4 py-2 text-tinta">
                      {p.dias_entrega ?? '—'}
                    </td>
                    <td className="px-4 py-2">
                      {p.activo ? (
                        <span className="rounded-md bg-toque px-2 py-0.5 text-xs font-semibold text-verde">
                          Activo
                        </span>
                      ) : (
                        <span className="rounded-md bg-campo px-2 py-0.5 text-xs font-semibold text-suave">
                          Inactivo
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex flex-wrap gap-1">
                        {puedeEscribir ? (
                          <button
                            type="button"
                            onClick={() => setModalProveedor(p)}
                            className="rounded-lg p-1.5 text-suave hover:bg-toque"
                            aria-label="Editar"
                          >
                            <Edit size={16} strokeWidth={1.5} />
                          </button>
                        ) : null}
                        <Link
                          to={`/proveedores/facturas?proveedor_id=${p.id}`}
                          className="inline-flex rounded-lg p-1.5 text-suave hover:bg-toque"
                          aria-label="Ver facturas"
                        >
                          <FileText size={16} strokeWidth={1.5} />
                        </Link>
                        {puedeEscribir && p.activo ? (
                          <button
                            type="button"
                            onClick={() => handleDesactivar(p)}
                            className="rounded-lg p-1.5 text-rojo hover:bg-rojo-fondo"
                            aria-label="Desactivar"
                          >
                            <Trash2 size={16} strokeWidth={1.5} />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {proveedores.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-linea bg-hoja p-4"
              >
                <button
                  type="button"
                  onClick={() => abrirDetalle(p)}
                  className="text-left text-lg font-semibold text-verde"
                >
                  {p.nombre}
                </button>
                <p className="mt-1 text-sm text-suave">
                  {p.nif || 'Sin NIF'} · {p.telefono || '—'}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {p.activo ? (
                    <span className="rounded-md bg-toque px-2 py-0.5 text-xs font-semibold text-verde">
                      Activo
                    </span>
                  ) : (
                    <span className="rounded-md bg-campo px-2 py-0.5 text-xs text-suave">
                      Inactivo
                    </span>
                  )}
                </div>
                <div className="mt-3 flex gap-2">
                  {puedeEscribir ? (
                    <button
                      type="button"
                      onClick={() => setModalProveedor(p)}
                      className="rounded-lg border border-linea px-3 py-1.5 text-sm"
                    >
                      Editar
                    </button>
                  ) : null}
                  <Link
                    to={`/proveedores/facturas?proveedor_id=${p.id}`}
                    className="rounded-lg border border-linea px-3 py-1.5 text-sm"
                  >
                    Facturas
                  </Link>
                  {puedeEscribir && p.activo ? (
                    <button
                      type="button"
                      onClick={() => handleDesactivar(p)}
                      className="rounded-lg border border-rojo px-3 py-1.5 text-sm text-rojo"
                    >
                      Desactivar
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  )
}
