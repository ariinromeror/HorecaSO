import { AlertTriangle, Edit, Plus, Trash2 } from 'lucide-react'
import { stripEmojis } from '../../../../utils/textSanitize'
import { BTN_DANGER, BTN_PRIMARY, CARD } from '../constants'

export default function CategoriasPanel({
  errorCat,
  loadingCat,
  categoriasOrdenadas,
  openCategoriaModal,
  handleDeleteCategoria,
}) {
  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={() => openCategoriaModal(null)}
          className={`flex h-12 items-center gap-2 px-6 ${BTN_PRIMARY}`}
        >
          <Plus size={20} strokeWidth={1.5} />
          Nueva categoría
        </button>
      </div>
      {errorCat ? (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-rojo bg-rojo-fondo p-4 text-[15px] text-rojo">
          <AlertTriangle size={20} strokeWidth={1.5} />
          {errorCat}
        </div>
      ) : null}
      {loadingCat ? (
        <p className="text-[15px] text-suave">
          Cargando categorías…
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categoriasOrdenadas.map((cat) => (
            <div key={cat.id} className={`${CARD} p-5 shadow-sm`}>
              <div className="flex gap-4">
                <div
                  className="h-14 w-14 shrink-0 rounded-lg border border-linea"
                  style={{ backgroundColor: cat.color || '#f59e0b' }}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-tinta">
                    {stripEmojis(cat.nombre || '').trim() || '—'}
                  </p>
                  <p className="mt-1 text-sm text-suave">
                    Icono:{' '}
                    <span className="font-mono text-xs">
                      {stripEmojis(cat.icono || '').trim() || '—'}
                    </span>
                  </p>
                  <p className="text-sm text-suave">
                    Orden: {cat.orden ?? 0}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openCategoriaModal(cat)}
                  className="flex h-10 items-center gap-1 rounded-lg border border-linea bg-campo px-3 text-[15px] font-medium text-tinta"
                >
                  <Edit size={18} strokeWidth={1.5} />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCategoria(cat)}
                  className={`flex h-10 items-center gap-1 ${BTN_DANGER}`}
                >
                  <Trash2 size={18} strokeWidth={1.5} />
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
