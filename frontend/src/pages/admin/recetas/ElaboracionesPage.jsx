import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Layers, Plus, Wallet } from 'lucide-react'
import {
  addIngredientesRecetaBulk,
  updateIngredienteReceta,
  createElaboracion,
  createRecetaPlatoNuevo,
  deleteIngredienteReceta,
  getAdminCategorias,
  getArticulosInventario,
  getRecetaCoste,
  getRecetas,
  updateReceta,
} from '../../../services/api'
import RecetaDetalleIngredientesSection from './RecetaDetalleIngredientesSection'
import IngredientesGridEditor from './components/IngredientesGridEditor'
import {
  newGridRow,
  validRowsFromGrid,
} from './ingredientesImportUtils'
import {
  formatEuro,
  precioVentaSugerido,
  readPctCosteVenta,
  writePctCosteVenta,
} from './recetasUtils'

const CARD =
  'rounded-xl border border-linea bg-hoja p-5'
const INPUT =
  'w-full min-w-0 rounded-lg border border-linea bg-campo px-4 py-3 text-[15px] text-tinta'
const BTN =
  'inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-verde px-4 font-semibold text-white hover:bg-verde-fuerte disabled:opacity-40'

const UNIDAD_SALIDA_OPTS = [
  { value: 'kg', label: 'kg (kilogramos)' },
  { value: 'g', label: 'g (gramos)' },
  { value: 'L', label: 'L (litros)' },
  { value: 'ml', label: 'ml (mililitros)' },
  { value: 'ud', label: 'ud (unidades)' },
  { value: 'bot', label: 'bot (botellas)' },
]

export default function ElaboracionesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [lista, setLista] = useState([])
  const [articulos, setArticulos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [detalle, setDetalle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState(null)
  const [formErr, setFormErr] = useState(null)
  const [savingBase, setSavingBase] = useState(false)
  const [savingIngredienteId, setSavingIngredienteId] = useState(null)
  const [editingRecetaId, setEditingRecetaId] = useState(null)
  const [modoCreacion, setModoCreacion] = useState('plato')
  const [pctCosteVenta, setPctCosteVenta] = useState(() =>
    readPctCosteVenta()
  )
  const [form, setForm] = useState({
    nombre: '',
    categoria_id: '',
    unidad_medida: 'kg',
    rendimiento: '1',
    instrucciones: '',
  })
  /** Filas de la tabla / import al crear receta. */
  const [gridRows, setGridRows] = useState(() => [newGridRow()])
  const [savingBulk, setSavingBulk] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setErr(null)
    try {
      const [recetasRes, articulosRes, catRes] = await Promise.all([
        getRecetas(),
        getArticulosInventario(),
        getAdminCategorias(),
      ])
      setLista(Array.isArray(recetasRes.data) ? recetasRes.data : [])
      setArticulos(Array.isArray(articulosRes.data) ? articulosRes.data : [])
      const cats = Array.isArray(catRes.data) ? catRes.data : []
      setCategorias(
        [...cats].sort((a, b) =>
          String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es', {
            sensitivity: 'base',
          })
        )
      )
    } catch (e) {
      setErr(e.response?.data?.detail || 'Error al cargar recetas')
      setLista([])
      setArticulos([])
      setCategorias([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const recetasOrdenadas = useMemo(
    () =>
      [...lista].sort((a, b) =>
        String(a.producto_nombre || '').localeCompare(
          String(b.producto_nombre || ''),
          'es',
          { sensitivity: 'base' }
        )
      ),
    [lista]
  )

  const loadDetalle = useCallback(async (recetaId) => {
    const res = await getRecetaCoste(recetaId)
    const d = res.data
    setDetalle(d)
    setEditingRecetaId(String(recetaId))
    setModoCreacion(d.es_elaboracion ? 'elaboracion' : 'plato')
    setForm((f) => ({
      ...f,
      rendimiento:
        d.rendimiento != null ? String(d.rendimiento) : f.rendimiento,
      instrucciones: d.instrucciones || '',
    }))
  }, [])

  const recetaParam = searchParams.get('receta')
  useEffect(() => {
    if (!recetaParam) return
    let cancelled = false
    void (async () => {
      try {
        await loadDetalle(recetaParam)
        if (!cancelled) setSearchParams({}, { replace: true })
      } catch (e) {
        if (!cancelled) {
          setFormErr(
            e.response?.data?.detail || 'No se pudo cargar la receta'
          )
          setSearchParams({}, { replace: true })
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [recetaParam, loadDetalle, setSearchParams])

  const resetEditor = () => {
    setEditingRecetaId(null)
    setDetalle(null)
    setFormErr(null)
    setModoCreacion('plato')
    setForm({
      nombre: '',
      categoria_id: '',
      unidad_medida: 'kg',
      rendimiento: '1',
      instrucciones: '',
    })
    setGridRows([newGridRow()])
  }

  const handleGuardarBase = async () => {
    setFormErr(null)
    const rend = Number(String(form.rendimiento).replace(',', '.'))
    if (Number.isNaN(rend) || rend <= 0) {
      setFormErr('Cantidad de salida no válida')
      return
    }

    setSavingBase(true)
    try {
      if (editingRecetaId) {
        await updateReceta(editingRecetaId, {
          rendimiento: rend,
          instrucciones: form.instrucciones.trim() || null,
        })
        await loadDetalle(editingRecetaId)
        await load()
        return
      }

      let res
      if (modoCreacion === 'plato') {
        const nombre = form.nombre.trim()
        if (!nombre) {
          setFormErr('Indica el nombre del plato')
          return
        }
        const body = {
          nombre,
          rendimiento: rend,
          tiempo_preparacion: null,
          instrucciones: form.instrucciones.trim() || null,
        }
        if (form.categoria_id) {
          body.categoria_id = form.categoria_id
        }
        res = await createRecetaPlatoNuevo(body)
      } else {
        const nombre = form.nombre.trim()
        if (!nombre) {
          setFormErr('Indica un nombre para la elaboración')
          return
        }
        res = await createElaboracion({
          nombre,
          unidad_medida: form.unidad_medida || 'kg',
          rendimiento: rend,
          tiempo_preparacion: null,
          instrucciones: form.instrucciones.trim() || null,
        })
      }

      const id = res?.data?.id
      const lineasAGuardar = validRowsFromGrid(gridRows)
      if (id && lineasAGuardar.length > 0) {
        await addIngredientesRecetaBulk(
          id,
          lineasAGuardar.map((line) => ({
            articulo_id: line.articulo_id,
            cantidad_neta: line.cantidad_neta,
            porcentaje_merma: Number(line.porcentaje_merma) || 0,
            unidad: line.unidad,
          }))
        )
        setGridRows([newGridRow()])
      }
      if (id) {
        await loadDetalle(id)
      }
      await load()
    } catch (e) {
      setFormErr(
        e.response?.data?.detail || 'No se pudo guardar receta/elaboración'
      )
    } finally {
      setSavingBase(false)
    }
  }

  const handleUpdateIngrediente = async (ingredienteId, body) => {
    if (!editingRecetaId) return
    const neta = Number(body.cantidad_neta)
    const merma = Number(body.porcentaje_merma)
    if (Number.isNaN(neta) || neta <= 0) {
      setFormErr('Cantidad no válida')
      return
    }
    if (Number.isNaN(merma) || merma < 0 || merma >= 100) {
      setFormErr('Merma debe estar entre 0 y 99.99')
      return
    }
    setSavingIngredienteId(ingredienteId)
    try {
      await updateIngredienteReceta(editingRecetaId, ingredienteId, {
        cantidad_neta: neta,
        porcentaje_merma: merma,
      })
      await loadDetalle(editingRecetaId)
      await load()
      setFormErr(null)
    } catch (e) {
      setFormErr(e.response?.data?.detail || 'No se pudo guardar el ingrediente')
    } finally {
      setSavingIngredienteId(null)
    }
  }

  const handleDeleteIngrediente = async (ingredienteId) => {
    if (!editingRecetaId) return
    try {
      await deleteIngredienteReceta(editingRecetaId, ingredienteId)
      await loadDetalle(editingRecetaId)
      await load()
    } catch (e) {
      setFormErr(e.response?.data?.detail || 'No se pudo eliminar ingrediente')
    }
  }

  const costeNum = detalle
    ? Number(detalle.coste_total ?? detalle.coste ?? 0)
    : null
  const pvpSugerido =
    costeNum != null && costeNum > 0
      ? precioVentaSugerido(costeNum, pctCosteVenta)
      : null

  const onPctChange = (e) => {
    const v = e.target.value
    const n = Number(String(v).replace(',', '.'))
    setPctCosteVenta(Number.isFinite(n) ? n : pctCosteVenta)
    if (Number.isFinite(n) && n > 0 && n < 100) {
      writePctCosteVenta(n)
    }
  }

  return (
    <div className="min-h-full min-w-0 max-w-full overflow-x-hidden text-tinta">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div>
            <p className="text-[15px] text-suave">
              Crea un plato nuevo en carta o una elaboración, añade ingredientes
              y revisa el coste. El precio de venta se define después en carta.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 self-end sm:self-auto">
          <Link
            to="/admin/recetas"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-linea px-4 font-medium"
          >
            <ArrowLeft size={20} strokeWidth={1.5} />
            Recetas de carta
          </Link>
          <Link
            to="/admin/costes"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-linea px-4 font-medium"
          >
            <Wallet size={20} strokeWidth={1.5} />
            Gastos operativos
          </Link>
        </div>
      </div>

      <div className={CARD}>
        <div className="mb-3 flex items-center gap-2">
          <Plus className="text-verde" size={22} strokeWidth={1.5} />
          <h2 className="text-lg font-semibold">
            {editingRecetaId ? 'Datos de la receta' : 'Nueva receta'}
          </h2>
        </div>
        {formErr ? (
          <div className="mb-4 rounded-lg border border-rojo bg-rojo-fondo px-3 py-2 text-sm text-rojo">
            {formErr}
          </div>
        ) : null}
        <div className="space-y-3">
          {!editingRecetaId ? (
            <div>
              <label className="mb-1 block text-xs text-suave">
                Tipo
              </label>
              <select
                className={INPUT}
                value={modoCreacion}
                onChange={(e) => setModoCreacion(e.target.value)}
              >
                <option value="plato">Plato nuevo (aparece en carta, precio 0)</option>
                <option value="elaboracion">Solo elaboración (sub-receta)</option>
              </select>
            </div>
          ) : (
            <p className="text-sm text-suave">
              Editando:{' '}
              <strong className="text-tinta">
                {detalle?.producto_nombre || '—'}
              </strong>
              {detalle?.es_elaboracion ? (
                <span className="ml-2 rounded bg-campo px-2 py-0.5 text-xs">
                  Elaboración
                </span>
              ) : (
                <span className="ml-2 rounded bg-campo px-2 py-0.5 text-xs">
                  Plato en carta
                </span>
              )}
            </p>
          )}

          {!editingRecetaId && modoCreacion === 'plato' ? (
            <>
              <div>
                <label className="mb-1 block text-xs text-suave">
                  Nombre del plato
                </label>
                <input
                  className={INPUT}
                  value={form.nombre}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, nombre: e.target.value }))
                  }
                  placeholder="Ej. Ensalada césar"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-suave">
                  Categoría en carta (opcional)
                </label>
                <select
                  className={INPUT}
                  value={form.categoria_id}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, categoria_id: e.target.value }))
                  }
                >
                  <option value="">Primera categoría por orden</option>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : null}

          {!editingRecetaId && modoCreacion === 'elaboracion' ? (
            <>
              <div>
                <label className="mb-1 block text-xs text-suave">
                  Nombre
                </label>
                <input
                  className={INPUT}
                  value={form.nombre}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, nombre: e.target.value }))
                  }
                  placeholder="Ej. Salsa tártara"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-suave">
                  Unidad de salida
                </label>
                <select
                  className={INPUT}
                  value={form.unidad_medida}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, unidad_medida: e.target.value }))
                  }
                >
                  {UNIDAD_SALIDA_OPTS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : null}

          <div>
            <label className="mb-1 block text-xs text-suave">
              Cantidad de salida (rendimiento)
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              className={INPUT}
              value={form.rendimiento}
              onChange={(e) =>
                setForm((f) => ({ ...f, rendimiento: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-suave">
              Descripción / instrucciones
            </label>
            <textarea
              rows={3}
              className={`${INPUT} resize-y`}
              value={form.instrucciones}
              onChange={(e) =>
                setForm((f) => ({ ...f, instrucciones: e.target.value }))
              }
            />
          </div>

          {!editingRecetaId ? (
            <div className="rounded-lg border border-linea bg-campo p-4">
              <p className="mb-3 text-sm font-medium text-tinta">
                Ingredientes del inventario
              </p>
              <IngredientesGridEditor
                articulos={articulos}
                rows={gridRows}
                onChange={setGridRows}
                mode="create"
              />
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={savingBase}
              onClick={handleGuardarBase}
              className={BTN}
            >
              <Plus size={20} strokeWidth={1.5} />
              {editingRecetaId ? 'Guardar cambios' : 'Guardar'}
            </button>
            {editingRecetaId ? (
              <button
                type="button"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-linea px-4 font-medium"
                onClick={resetEditor}
              >
                Nuevo formulario
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {detalle ? (
        <div className={`mt-6 ${CARD}`}>
          <div className="mb-4 flex flex-col gap-3 border-b border-linea pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold">
                Ingredientes: {detalle.producto_nombre || 'Receta'}
              </h3>
              <p className="mt-1 text-sm text-suave">
                Coste total:{' '}
                <strong className="text-verde">
                  {formatEuro(detalle.coste_total ?? detalle.coste)}
                </strong>
              </p>
            </div>
            <div className="rounded-lg border border-linea bg-campo p-3 text-sm">
              <label className="mb-1 block text-xs text-suave">
                % coste sobre venta (objetivo)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="99"
                  step="0.5"
                  className="w-24 rounded border border-linea bg-hoja px-2 py-1"
                  value={pctCosteVenta}
                  onChange={onPctChange}
                />
                <span className="text-suave">%</span>
              </div>
              {pvpSugerido != null ? (
                <p className="mt-2 font-medium text-tinta">
                  PVP sugerido: {formatEuro(pvpSugerido)}
                </p>
              ) : (
                <p className="mt-2 text-xs text-suave">
                  Añade ingredientes con coste para ver el PVP sugerido.
                </p>
              )}
              {!detalle.es_elaboracion ? (
                <p className="mt-1 text-xs text-suave">
                  El precio real se edita en Carta cuando quieras publicarlo.
                </p>
              ) : (
                <p className="mt-1 text-xs text-suave">
                  Referencia interna; las elaboraciones no tienen PVP en carta.
                </p>
              )}
            </div>
          </div>
          <RecetaDetalleIngredientesSection
            recetaDetalle={detalle}
            articulos={articulos}
            onReloadCoste={loadDetalle}
            onBulkAddIngredientes={async (lineas) => {
              setSavingBulk(true)
              try {
                await addIngredientesRecetaBulk(
                  editingRecetaId,
                  lineas.map((line) => ({
                    articulo_id: line.articulo_id,
                    cantidad_neta: line.cantidad_neta,
                    porcentaje_merma: Number(line.porcentaje_merma) || 0,
                    unidad: line.unidad,
                  }))
                )
                await loadDetalle(editingRecetaId)
                await load()
                setFormErr(null)
              } finally {
                setSavingBulk(false)
              }
            }}
            onUpdateIngrediente={handleUpdateIngrediente}
            onDeleteIngrediente={handleDeleteIngrediente}
            savingBulk={savingBulk}
            savingIngredienteId={savingIngredienteId}
          />
        </div>
      ) : null}

      <div className={`mt-6 ${CARD}`}>
        <h2 className="mb-4 text-lg font-semibold">
          Recetas y elaboraciones
          {!loading ? (
            <span className="ml-2 text-sm font-normal text-suave">
              ({recetasOrdenadas.length})
            </span>
          ) : null}
        </h2>
        {loading ? (
          <p className="text-suave">Cargando…</p>
        ) : err ? (
          <p className="text-rojo">{err}</p>
        ) : recetasOrdenadas.length === 0 ? (
          <p className="text-sm text-suave">
            Aún no hay recetas ni elaboraciones.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-linea">
            <table className="horeca-body-text w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-linea bg-campo">
                  <th className="px-3 py-2">Nombre</th>
                  <th className="px-3 py-2">Tipo</th>
                  <th className="px-3 py-2 text-right">Coste calc.</th>
                  <th className="px-3 py-2 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {recetasOrdenadas.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-linea"
                  >
                    <td className="px-3 py-2 font-medium">
                      {row.producto_nombre || '—'}
                    </td>
                    <td className="px-3 py-2">
                      {row.es_elaboracion ? 'Elaboración' : 'Plato'}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {row.coste_calculado != null
                        ? formatEuro(row.coste_calculado)
                        : '—'}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => loadDetalle(row.id)}
                        className="font-medium text-verde hover:underline"
                      >
                        Editar aquí
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
