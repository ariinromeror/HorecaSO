import {
  AlertTriangle,
  ChevronDown,
  Edit,
  Filter,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import {
  BTN_DANGER,
  BTN_PRIMARY,
  CARD,
  INPUT,
  labelDestinoKds,
} from '../constants'

export default function ProductosPanel({
  errorProd,
  loadingProd,
  filtroCategoriaId,
  setFiltroCategoriaId,
  searchText,
  setSearchText,
  categoriasOrdenadas,
  productosFiltrados,
  openProductoModal,
  openAlergenosModal,
  handleDeleteProducto,
  toggleProductoActivo,
}) {
  return (
    <div>
      <div className="mb-4 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <Filter
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-suave"
              size={18}
              strokeWidth={1.5}
            />
            <select
              value={filtroCategoriaId}
              onChange={(e) => setFiltroCategoriaId(e.target.value)}
              className={`${INPUT} appearance-none pl-10 pr-10`}
            >
              <option value="">Todas las categorías</option>
              {categoriasOrdenadas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-suave"
              size={18}
              strokeWidth={1.5}
            />
          </div>
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-suave"
              size={18}
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Buscar por nombre…"
              className={`${INPUT} pl-10`}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={() => openProductoModal(null)}
          className={`flex h-12 shrink-0 items-center gap-2 px-6 ${BTN_PRIMARY}`}
        >
          <Plus size={20} strokeWidth={1.5} />
          Nuevo producto
        </button>
      </div>

      {errorProd ? (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-rojo bg-rojo-fondo p-4 text-[15px] text-rojo">
          <AlertTriangle size={20} strokeWidth={1.5} />
          {errorProd}
        </div>
      ) : null}

      {loadingProd ? (
        <p className="text-[15px] text-suave">
          Cargando productos…
        </p>
      ) : (
        <>
          {/* Móvil: cards */}
          <div className="space-y-3 md:hidden">
            {productosFiltrados.map((p) => (
              <div key={p.id} className={`${CARD} p-4 shadow-sm`}>
                <p className="text-[15px] font-semibold">{p.nombre}</p>
                <p className="mt-1 text-sm text-suave">
                  {p.categoria_nombre || '—'}
                </p>
                <p className="mt-2 text-[15px]">
                  {Number(p.precio).toFixed(2)} € · IVA {p.iva_porcentaje}%
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm text-suave">
                    Activo
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={p.activo !== false}
                    onClick={() => toggleProductoActivo(p)}
                    className={`relative h-7 w-12 rounded-full transition-colors ${
                      p.activo !== false
                        ? 'bg-verde'
                        : 'bg-linea'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-6 w-6 rounded-full bg-hoja shadow transition-transform ${
                        p.activo !== false ? 'left-5' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openProductoModal(p)}
                    className="flex h-10 items-center gap-1 rounded-lg border border-linea bg-campo px-3 text-[15px]"
                  >
                    <Edit size={18} strokeWidth={1.5} />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => openAlergenosModal(p)}
                    className="flex h-10 items-center gap-1 rounded-lg border border-linea bg-campo px-3 text-[15px]"
                  >
                    Alérgenos
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProducto(p)}
                    className={`flex h-10 items-center gap-1 ${BTN_DANGER}`}
                  >
                    <Trash2 size={18} strokeWidth={1.5} />
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Escritorio: tabla */}
          <div className={`hidden overflow-x-auto md:block ${CARD} shadow-sm`}>
            <table className="horeca-body-text w-full min-w-[640px] text-left text-[15px]">
              <thead>
                <tr className="border-b border-linea">
                  <th className="px-4 py-3 font-semibold text-suave">
                    Nombre
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Categoría
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Precio
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    IVA
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    KDS
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Activo
                  </th>
                  <th className="px-4 py-3 font-semibold text-suave">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {productosFiltrados.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-linea"
                  >
                    <td className="px-4 py-3 font-medium">{p.nombre}</td>
                    <td className="px-4 py-3 text-suave">
                      {p.categoria_nombre || '—'}
                    </td>
                    <td className="px-4 py-3">
                      {Number(p.precio).toFixed(2)} €
                    </td>
                    <td className="px-4 py-3">{p.iva_porcentaje}%</td>
                    <td className="px-4 py-3 text-suave">
                      {labelDestinoKds(p.destino_kds)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={p.activo !== false}
                        onClick={() => toggleProductoActivo(p)}
                        className={`relative h-7 w-12 rounded-full transition-colors ${
                          p.activo !== false
                            ? 'bg-verde'
                            : 'bg-linea'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-6 w-6 rounded-full bg-hoja shadow transition-transform ${
                            p.activo !== false ? 'left-5' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openProductoModal(p)}
                          className="flex h-10 items-center gap-1 rounded-lg border border-linea bg-campo px-3 text-[15px]"
                        >
                          <Edit size={18} strokeWidth={1.5} />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => openAlergenosModal(p)}
                          className="flex h-10 items-center gap-1 rounded-lg border border-linea bg-campo px-3 text-[15px]"
                        >
                          Alérgenos
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProducto(p)}
                          className={`flex h-10 items-center gap-1 ${BTN_DANGER}`}
                        >
                          <Trash2 size={18} strokeWidth={1.5} />
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
