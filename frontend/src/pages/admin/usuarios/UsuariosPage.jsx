import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Check,
  Plus,
  X,
} from 'lucide-react'
import {
  createAdminUsuario,
  getAdminOutlets,
  getAdminUsuarios,
  patchAdminUsuario,
} from '../../../services/api'
import { useAuth } from '../../../context/AuthContext'

const ROLES_OPERATIVOS = [
  { value: 'admin', label: 'Admin' },
  { value: 'director', label: 'Director' },
  { value: 'jefe_sala', label: 'Jefe de sala' },
  { value: 'camarero', label: 'Camarero' },
  { value: 'cocina', label: 'Cocina' },
  { value: 'barra', label: 'Barra' },
  { value: 'almacen', label: 'Almacén' },
]

function rolBadgeClass(rol) {
  const map = {
    admin:
      'bg-toque text-verde',
    director:
      'bg-info-fondo text-info',
    jefe_sala:
      'bg-info-fondo text-info',
    camarero:
      'bg-toque text-verde',
    cocina:
      'bg-aviso-fondo text-aviso',
    barra:
      'bg-info-fondo text-info',
    almacen:
      'bg-linea text-tinta',
  }
  return (
    map[rol] ||
    'bg-linea text-tinta'
  )
}

function rolLabel(rol) {
  return ROLES_OPERATIVOS.find((r) => r.value === rol)?.label || rol
}

function apiErrorMessage(err) {
  const d = err.response?.data?.detail
  if (typeof d === 'string') return d
  if (Array.isArray(d)) {
    return d.map((x) => x.msg || x).join(', ')
  }
  return err.message || 'Error'
}

const inputClass =
  'mt-1 w-full rounded-lg border border-linea bg-campo px-3 py-2 text-sm text-tinta'
const labelClass = 'text-xs font-medium text-suave'

export default function UsuariosPage() {
  const { user } = useAuth()
  const emailSlug = user?.email_slug || ''
  const emailSuffix = emailSlug ? `@${emailSlug}.com` : ''
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [outletOptions, setOutletOptions] = useState([])
  const [modalCreate, setModalCreate] = useState(false)
  const [modalEdit, setModalEdit] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const outletLabelMap = useMemo(() => {
    const m = new Map()
    outletOptions.forEach((o) => m.set(o.id, o.label))
    return m
  }, [outletOptions])

  const outletOptionsForEdit = useMemo(() => {
    if (!modalEdit?.outlet_id) return outletOptions
    const ids = new Set(outletOptions.map((o) => o.id))
    if (ids.has(modalEdit.outlet_id)) return outletOptions
    return [
      {
        id: modalEdit.outlet_id,
        label: 'Sala asignada',
      },
      ...outletOptions,
    ]
  }, [outletOptions, modalEdit])

  const loadOutletsFromMesas = useCallback(async () => {
    try {
      const res = await getAdminOutlets()
      const list = Array.isArray(res.data?.items) ? res.data.items : []
      setOutletOptions(
        list.map((o) => ({
          id: o.id,
          label: o.nombre || 'Sala',
        }))
      )
    } catch {
      setOutletOptions([])
    }
  }, [])

  const loadUsuarios = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getAdminUsuarios()
      const list = res.data?.items
      setItems(Array.isArray(list) ? list : [])
    } catch (e) {
      setError(apiErrorMessage(e))
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUsuarios()
    loadOutletsFromMesas()
  }, [loadUsuarios, loadOutletsFromMesas])

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px] text-suave">
          Alta y edición de usuarios del mismo tenant
          {emailSuffix ? ` · login ${emailSuffix}` : ''}
        </p>
        <button
          type="button"
          onClick={() => {
            setFeedback(null)
            setModalCreate(true)
          }}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-verde px-4 text-sm font-medium text-white hover:bg-verde-fuerte"
        >
          <Plus size={18} strokeWidth={1.5} />
          Nuevo usuario
        </button>
      </div>

      {feedback?.msg ? (
        <div
          className={`mb-4 flex items-center gap-2 rounded-lg border px-4 py-2 text-sm ${
            feedback.type === 'ok'
              ? 'border-verde bg-toque text-verde'
              : 'border-rojo bg-rojo-fondo text-rojo'
          }`}
          role="status"
        >
          {feedback.type === 'ok' ? (
            <Check size={18} strokeWidth={1.5} />
          ) : (
            <AlertTriangle size={18} strokeWidth={1.5} />
          )}
          {feedback.msg}
        </div>
      ) : null}

      {error ? (
        <div
          className="mb-4 flex items-center gap-2 rounded-lg border border-rojo bg-rojo-fondo px-4 py-3 text-sm text-rojo"
          role="alert"
        >
          <AlertTriangle size={18} strokeWidth={1.5} />
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-linea bg-hoja">
        <div className="overflow-x-auto">
          <table className="horeca-body-text w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-linea bg-campo">
                <th className="px-4 py-3 font-semibold text-tinta">
                  Nombre
                </th>
                <th className="px-4 py-3 font-semibold text-tinta">
                  Email
                </th>
                <th className="px-4 py-3 font-semibold text-tinta">
                  Rol
                </th>
                <th className="px-4 py-3 font-semibold text-tinta">
                  Sala
                </th>
                <th className="px-4 py-3 font-semibold text-tinta">
                  Activo
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-suave"
                  >
                    Cargando…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-suave"
                  >
                    No hay usuarios
                  </td>
                </tr>
              ) : (
                items.map((row) => (
                  <tr
                    key={row.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setFeedback(null)
                      setModalEdit(row)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setFeedback(null)
                        setModalEdit(row)
                      }
                    }}
                    className="cursor-pointer border-b border-linea transition-colors last:border-0 hover:bg-toque"
                  >
                    <td className="px-4 py-3 font-medium text-tinta">
                      {row.nombre}
                    </td>
                    <td className="px-4 py-3 text-suave">
                      {row.email}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${rolBadgeClass(row.rol)}`}
                      >
                        {rolLabel(row.rol)}
                      </span>
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-3 text-suave">
                      {row.outlet_id
                        ? outletLabelMap.get(row.outlet_id) || 'Sala asignada'
                        : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          row.activo
                            ? 'inline-flex rounded-full bg-toque px-2.5 py-0.5 text-xs font-medium text-verde'
                            : 'inline-flex rounded-full bg-linea px-2.5 py-0.5 text-xs font-medium text-suave'
                        }
                      >
                        {row.activo ? 'Sí' : 'No'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalCreate ? (
        <UsuarioCreateModal
          emailSuffix={emailSuffix}
          outletOptions={outletOptions}
          submitting={submitting}
          onClose={() => setModalCreate(false)}
          onSubmit={async (body) => {
            setSubmitting(true)
            try {
              await createAdminUsuario(body)
              setModalCreate(false)
              setFeedback({ type: 'ok', msg: 'Usuario creado' })
              await loadUsuarios()
            } catch (e) {
              setFeedback({ type: 'err', msg: apiErrorMessage(e) })
            } finally {
              setSubmitting(false)
            }
          }}
        />
      ) : null}

      {modalEdit ? (
        <UsuarioEditModal
          userRow={modalEdit}
          outletOptions={outletOptionsForEdit}
          submitting={submitting}
          onClose={() => setModalEdit(null)}
          onSubmit={async (body) => {
            setSubmitting(true)
            try {
              await patchAdminUsuario(modalEdit.id, body)
              setModalEdit(null)
              setFeedback({ type: 'ok', msg: 'Usuario actualizado' })
              await loadUsuarios()
            } catch (e) {
              setFeedback({ type: 'err', msg: apiErrorMessage(e) })
            } finally {
              setSubmitting(false)
            }
          }}
        />
      ) : null}
    </div>
  )
}

function UsuarioCreateModal({
  emailSuffix,
  outletOptions,
  submitting,
  onClose,
  onSubmit,
}) {
  const [nombre, setNombre] = useState('')
  const [localpart, setLocalpart] = useState('')
  const [password, setPassword] = useState('')
  const [rol, setRol] = useState('camarero')
  const [outletId, setOutletId] = useState('')

  const handleCreate = () => {
    if (password.length < 8) return
    const part = localpart.trim().toLowerCase().replace(/@.*$/, '')
    if (!part) return
    const email = emailSuffix ? `${part}${emailSuffix}` : part
    onSubmit({
      nombre: nombre.trim(),
      email,
      password,
      rol,
      outlet_id: outletId || null,
    })
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-tinta/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-create-title"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-linea bg-hoja p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-2">
          <h2
            id="modal-create-title"
            className="text-lg font-bold text-tinta"
          >
            Nuevo usuario
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-suave hover:bg-toque"
            aria-label="Cerrar"
          >
            <X size={22} strokeWidth={1.5} />
          </button>
        </div>
        <div className="space-y-3">
          <div>
            <label htmlFor="cu-nombre" className={labelClass}>
              Nombre
            </label>
            <input
              id="cu-nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="cu-email" className={labelClass}>
              Usuario de login
            </label>
            <div className="mt-1 flex overflow-hidden rounded-lg border border-linea">
              <input
                id="cu-email"
                value={localpart}
                onChange={(e) => setLocalpart(e.target.value)}
                className="min-w-0 flex-1 bg-campo px-3 py-2 text-sm text-tinta focus:outline-none"
                placeholder="empleado"
                autoComplete="off"
              />
              <span className="flex items-center bg-campo px-3 text-sm text-suave">
                {emailSuffix || '@…'}
              </span>
            </div>
            {!emailSuffix ? (
              <p className="mt-1 text-xs text-aviso">
                Sin slug del local: vuelve a iniciar sesión o revisa el tenant.
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="cu-pass" className={labelClass}>
              Contraseña (mín. 8 caracteres)
            </label>
            <input
              id="cu-pass"
              type="password"
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="cu-rol" className={labelClass}>
              Rol
            </label>
            <select
              id="cu-rol"
              value={rol}
              onChange={(e) => setRol(e.target.value)}
              className={inputClass}
            >
              {ROLES_OPERATIVOS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cu-outlet" className={labelClass}>
              Sala (outlet)
            </label>
            <select
              id="cu-outlet"
              value={outletId}
              onChange={(e) => setOutletId(e.target.value)}
              className={inputClass}
            >
              <option value="">— Ninguno —</option>
              {outletOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-lg border border-linea px-4 py-2 text-sm font-medium text-tinta hover:bg-toque"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={submitting || !emailSuffix}
              onClick={handleCreate}
              className="rounded-lg bg-verde px-4 py-2 text-sm font-medium text-white hover:bg-verde-fuerte disabled:opacity-50"
            >
              {submitting ? 'Guardando…' : 'Crear'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function UsuarioEditModal({ userRow, outletOptions, submitting, onClose, onSubmit }) {
  const [nombre, setNombre] = useState(userRow.nombre || '')
  const [rol, setRol] = useState(userRow.rol || 'camarero')
  const [outletId, setOutletId] = useState(userRow.outlet_id || '')
  const [activo, setActivo] = useState(!!userRow.activo)

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      nombre: nombre.trim(),
      rol,
      outlet_id: outletId || null,
      activo,
    })
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-tinta/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-edit-title"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-linea bg-hoja p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-2">
          <h2
            id="modal-edit-title"
            className="text-lg font-bold text-tinta"
          >
            Editar usuario
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-suave hover:bg-toque"
            aria-label="Cerrar"
          >
            <X size={22} strokeWidth={1.5} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <span className={labelClass}>Email</span>
            <p className="mt-1 text-sm text-tinta">
              {userRow.email}
            </p>
            <p className="mt-1 text-xs text-suave">
              El email no se puede cambiar desde aquí
            </p>
          </div>
          <div>
            <label htmlFor="eu-nombre" className={labelClass}>
              Nombre
            </label>
            <input
              id="eu-nombre"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="eu-rol" className={labelClass}>
              Rol
            </label>
            <select
              id="eu-rol"
              value={rol}
              onChange={(e) => setRol(e.target.value)}
              className={inputClass}
            >
              {ROLES_OPERATIVOS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="eu-outlet" className={labelClass}>
              Sala (outlet)
            </label>
            <select
              id="eu-outlet"
              value={outletId}
              onChange={(e) => setOutletId(e.target.value)}
              className={inputClass}
            >
              <option value="">— Ninguno —</option>
              {outletOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-lg border border-linea px-3 py-3">
            <span className="text-sm font-medium text-tinta">
              Usuario activo
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={activo}
              onClick={() => setActivo((a) => !a)}
              className={[
                'relative h-7 w-12 shrink-0 rounded-full transition-colors',
                activo ? 'bg-verde' : 'bg-linea',
              ].join(' ')}
            >
              <span
                className={[
                  'absolute top-0.5 h-6 w-6 rounded-full bg-hoja shadow transition-transform',
                  activo ? 'left-5' : 'left-0.5',
                ].join(' ')}
              />
            </button>
          </div>
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-lg border border-linea px-4 py-2 text-sm font-medium text-tinta hover:bg-toque"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-verde px-4 py-2 text-sm font-medium text-white hover:bg-verde-fuerte disabled:opacity-50"
            >
              {submitting ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
