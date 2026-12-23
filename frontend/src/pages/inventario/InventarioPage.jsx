import {
  AlertTriangle,
  ArrowLeftRight,
  Calculator,
  ChevronDown,
  Package,
} from 'lucide-react'
import ArticuloModal from './components/ArticuloModal'
import ArticulosTable from './components/ArticulosTable'
import CalibracionMermaPanel from './components/CalibracionMermaPanel'
import InventarioFisicoModal from './components/InventarioFisicoModal'
import MovimientoModal from './components/MovimientoModal'
import MovimientosTable from './components/MovimientosTable'
import { BTN_SECONDARY, ICON_PROPS } from './constants'
import { useInventarioData } from './hooks/useInventarioData'

export default function InventarioPage() {
  const inv = useInventarioData()

  return (
    <div className="min-h-0 flex-1 overflow-auto">
      <div className="mx-auto max-w-7xl min-w-0 space-y-4">
        <div className="mb-2 flex min-w-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => inv.setTab('articulos')}
              className={`flex h-12 items-center gap-2 rounded-lg px-4 text-[15px] font-medium transition-colors ${
                inv.tab === 'articulos'
                  ? 'bg-toque text-verde'
                  : 'bg-campo text-suave'
              }`}
            >
              <Package size={20} strokeWidth={1.5} />
              Artículos
            </button>
            <button
              type="button"
              onClick={() => inv.setTab('movimientos')}
              className={`flex h-12 items-center gap-2 rounded-lg px-4 text-[15px] font-medium transition-colors ${
                inv.tab === 'movimientos'
                  ? 'bg-toque text-verde'
                  : 'bg-campo text-suave'
              }`}
            >
              <ArrowLeftRight size={20} strokeWidth={1.5} />
              Movimientos
            </button>
            <button
              type="button"
              onClick={() => inv.setTab('calibracion')}
              className={`flex h-12 items-center gap-2 rounded-lg px-4 text-[15px] font-medium transition-colors ${
                inv.tab === 'calibracion'
                  ? 'bg-toque text-verde'
                  : 'bg-campo text-suave'
              }`}
            >
              <Calculator size={20} strokeWidth={1.5} />
              Calibración útil
            </button>
        </div>

        {inv.feedback.msg ? (
          <div
            className={`rounded-xl border px-4 py-3 text-sm ${
              inv.feedback.type === 'ok'
                ? 'border-verde bg-toque text-verde'
                : 'border-rojo bg-rojo-fondo text-rojo'
            }`}
            role="status"
          >
            {inv.feedback.msg}
          </div>
        ) : null}

        {inv.alertas.length > 0 ? (
          <div className="rounded-xl border border-rojo bg-rojo-fondo p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 gap-3">
                <AlertTriangle
                  {...ICON_PROPS}
                  className="mt-0.5 h-5 w-5 shrink-0 text-rojo"
                />
                <div className="min-w-0">
                  <p className="font-semibold text-rojo">
                    {inv.alertas.length} artículo
                    {inv.alertas.length !== 1 ? 's' : ''} por debajo del stock
                    mínimo
                  </p>
                  {inv.alertBannerOpen ? (
                    <p className="mt-2 text-sm text-tinta break-words">
                      {inv.alertasInline}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={inv.verTodosAlertas}
                  className={BTN_SECONDARY}
                >
                  Ver todos
                </button>
                <button
                  type="button"
                  onClick={() => inv.setAlertBannerOpen((o) => !o)}
                  className="rounded-lg p-2 text-suave hover:bg-toque"
                  aria-expanded={inv.alertBannerOpen}
                  aria-label={
                    inv.alertBannerOpen ? 'Colapsar alertas' : 'Expandir alertas'
                  }
                >
                  <ChevronDown
                    {...ICON_PROPS}
                    className={`h-5 w-5 transition-transform ${inv.alertBannerOpen ? '' : '-rotate-90'}`}
                  />
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {inv.tab === 'articulos' ? (
          <ArticulosTable
            buscar={inv.buscar}
            setBuscar={inv.setBuscar}
            categoriaFiltro={inv.categoriaFiltro}
            setCategoriaFiltro={inv.setCategoriaFiltro}
            soloAlertas={inv.soloAlertas}
            setSoloAlertas={inv.setSoloAlertas}
            canEditArticulo={inv.canEditArticulo}
            canMovimiento={inv.canMovimiento}
            loadingArticulos={inv.loadingArticulos}
            articulos={inv.articulos}
            openNuevoArticulo={inv.openNuevoArticulo}
            openInventarioFisico={inv.openInventarioFisico}
            openEditarArticulo={inv.openEditarArticulo}
            openMovimiento={inv.openMovimiento}
          />
        ) : inv.tab === 'movimientos' ? (
          <MovimientosTable
            filtroMovArticulo={inv.filtroMovArticulo}
            setFiltroMovArticulo={inv.setFiltroMovArticulo}
            filtroMovTipo={inv.filtroMovTipo}
            setFiltroMovTipo={inv.setFiltroMovTipo}
            filtroMovDesde={inv.filtroMovDesde}
            setFiltroMovDesde={inv.setFiltroMovDesde}
            filtroMovHasta={inv.filtroMovHasta}
            setFiltroMovHasta={inv.setFiltroMovHasta}
            aplicarFiltrosMovimientos={inv.aplicarFiltrosMovimientos}
            articulosOpciones={inv.articulosOpciones}
            loadingMovimientos={inv.loadingMovimientos}
            movimientosEnriquecidos={inv.movimientosEnriquecidos}
          />
        ) : (
          <CalibracionMermaPanel
            articulos={inv.articulos}
            loadingArticulos={inv.loadingArticulos}
            canEdit={inv.canEditArticulo}
            loadArticulos={inv.loadArticulos}
            loadArticulosOpciones={inv.loadArticulosOpciones}
            onFeedback={(msg, type) =>
              inv.setFeedback({ msg, type: type === 'ok' ? 'ok' : 'err' })
            }
          />
        )}
      </div>

      <ArticuloModal
        modalArticulo={inv.modalArticulo}
        setModalArticulo={inv.setModalArticulo}
        formArticulo={inv.formArticulo}
        setFormArticulo={inv.setFormArticulo}
        submitArticulo={inv.submitArticulo}
        savingArticulo={inv.savingArticulo}
        skuManual={inv.skuManual}
        setSkuManual={inv.setSkuManual}
        articulos={inv.articulosOpciones?.length ? inv.articulosOpciones : inv.articulos}
      />

      <MovimientoModal
        modalMovimiento={inv.modalMovimiento}
        setModalMovimiento={inv.setModalMovimiento}
        formMovimiento={inv.formMovimiento}
        setFormMovimiento={inv.setFormMovimiento}
        submitMovimiento={inv.submitMovimiento}
        savingMovimiento={inv.savingMovimiento}
      />

      <InventarioFisicoModal
        modalInventarioFisico={inv.modalInventarioFisico}
        setModalInventarioFisico={inv.setModalInventarioFisico}
        articulosOpciones={inv.articulosOpciones}
        inventarioFisicoData={inv.inventarioFisicoData}
        setInventarioFisicoData={inv.setInventarioFisicoData}
        countInventarioCambios={inv.countInventarioCambios}
        submitInventarioFisico={inv.submitInventarioFisico}
        savingInventario={inv.savingInventario}
      />
    </div>
  )
}
