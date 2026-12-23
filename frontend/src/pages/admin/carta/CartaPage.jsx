import { BookOpen, Tag } from 'lucide-react'
import AlergenosModal from './components/AlergenosModal'
import CategoriaModal from './components/CategoriaModal'
import CategoriasPanel from './components/CategoriasPanel'
import ProductoModal from './components/ProductoModal'
import ProductosPanel from './components/ProductosPanel'
import { useCarta } from './hooks/useCarta'

export default function CartaPage() {
  const c = useCarta()

  return (
    <div className="min-h-full min-w-0 max-w-full overflow-x-hidden text-tinta">
      <div className="mb-6 flex min-w-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => c.setTab('categorias')}
            className={`flex h-12 items-center gap-2 rounded-lg px-4 text-[15px] font-medium transition-colors ${
              c.tab === 'categorias'
                ? 'bg-toque text-verde'
                : 'bg-campo text-suave'
            }`}
          >
            <Tag size={20} strokeWidth={1.5} />
            Categorías
          </button>
          <button
            type="button"
            onClick={() => c.setTab('productos')}
            className={`flex h-12 items-center gap-2 rounded-lg px-4 text-[15px] font-medium transition-colors ${
              c.tab === 'productos'
                ? 'bg-toque text-verde'
                : 'bg-campo text-suave'
            }`}
          >
            <BookOpen size={20} strokeWidth={1.5} />
            Productos
          </button>
      </div>

      {c.feedback ? (
        <div
          className={`mb-4 rounded-lg border px-4 py-3 text-[15px] ${
            c.feedback.type === 'success'
              ? 'border-verde bg-toque text-verde'
              : 'border-rojo bg-rojo-fondo text-rojo'
          }`}
          role="status"
        >
          {c.feedback.msg}
        </div>
      ) : null}

      {c.tab === 'categorias' ? (
        <CategoriasPanel
          errorCat={c.errorCat}
          loadingCat={c.loadingCat}
          categoriasOrdenadas={c.categoriasOrdenadas}
          openCategoriaModal={c.openCategoriaModal}
          handleDeleteCategoria={c.handleDeleteCategoria}
        />
      ) : (
        <ProductosPanel
          errorProd={c.errorProd}
          loadingProd={c.loadingProd}
          filtroCategoriaId={c.filtroCategoriaId}
          setFiltroCategoriaId={c.setFiltroCategoriaId}
          searchText={c.searchText}
          setSearchText={c.setSearchText}
          categoriasOrdenadas={c.categoriasOrdenadas}
          productosFiltrados={c.productosFiltrados}
          openProductoModal={c.openProductoModal}
          openAlergenosModal={c.openAlergenosModal}
          handleDeleteProducto={c.handleDeleteProducto}
          toggleProductoActivo={c.toggleProductoActivo}
        />
      )}

      <CategoriaModal
        open={c.modal === 'categoria'}
        editingCategoria={c.editingCategoria}
        onClose={() => c.setModal('none')}
        modalMsg={c.modalMsg}
        catForm={c.catForm}
        setCatForm={c.setCatForm}
        submitCategoria={c.submitCategoria}
      />

      <ProductoModal
        open={c.modal === 'producto'}
        editingProducto={c.editingProducto}
        onClose={() => c.setModal('none')}
        modalMsg={c.modalMsg}
        prodForm={c.prodForm}
        setProdForm={c.setProdForm}
        categoriasOrdenadas={c.categoriasOrdenadas}
        submitProducto={c.submitProducto}
      />

      <AlergenosModal
        open={c.modal === 'alergenos'}
        editingProducto={c.editingProducto}
        onClose={() => c.setModal('none')}
        modalMsg={c.modalMsg}
        alergenosList={c.alergenosList}
        alergenosSeleccion={c.alergenosSeleccion}
        toggleAlergeno={c.toggleAlergeno}
        submitAlergenos={c.submitAlergenos}
      />
    </div>
  )
}
