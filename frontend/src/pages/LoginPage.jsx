import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  BriefcaseBusiness,
  ChefHat,
  HandPlatter,
  Loader2,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react'
import ProjectInfoModal from '../components/ProjectInfoModal'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

/**
 * Acceso de demostración. Solo se muestra con VITE_DEMO_MODE=true (o en Vite DEV).
 * No lleva emails ni contraseñas: el backend (POST /api/auth/demo/{rol}) emite la
 * sesión y solo responde si el servidor tiene DEMO_MODE=true.
 */
function buildDemoAccounts() {
  if (!import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE !== 'true') return []
  return [
    { rol: 'admin', label: 'Entrar como Administrador', Icon: ShieldCheck },
    { rol: 'camarero', label: 'Entrar como Camarero', Icon: HandPlatter },
    { rol: 'cocina', label: 'Entrar como Cocinero', Icon: ChefHat },
  ]
}

const DEMO_ACCOUNTS = buildDemoAccounts()

function homePathForUser(user) {
  return user?.rol === 'superadmin' ? '/superadmin/tenants' : '/menu'
}

export default function LoginPage() {
  const { login, loginDemo, isAuthenticated, isLoading, user } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [demoLoading, setDemoLoading] = useState(null)
  const [showProjectModal, setShowProjectModal] = useState(false)

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate(homePathForUser(user), { replace: true })
    }
  }, [isAuthenticated, isLoading, user, navigate])

  const extractError = (e) => {
    if (e.code === 'ECONNABORTED' || e.message?.includes('timeout')) {
      return 'La API tardó demasiado. ¿Está arrancado el backend (uvicorn en :8000)?'
    }
    const status = e.response?.status
    if (!e.response) {
      return 'No hay respuesta del servidor. Comprueba la conexión o que la API esté arrancada.'
    }
    if (status === 502 || status === 503 || status === 504) {
      return 'El servidor no está disponible ahora. Espera un momento y vuelve a intentarlo.'
    }
    const detail = e.response?.data?.detail
    return typeof detail === 'string'
      ? detail
      : Array.isArray(detail)
        ? detail.map((d) => d.msg || d).join(', ')
        : 'Error al iniciar sesión'
  }

  const handleEntrar = async () => {
    setError('')
    if (!email.trim() || !password) {
      setError('Introduce email y contraseña')
      return
    }
    setLoading(true)
    try {
      const userData = await login(email.trim(), password)
      navigate(homePathForUser(userData), { replace: true })
    } catch (e) {
      setError(extractError(e))
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = async (account) => {
    setError('')
    setDemoLoading(account.rol)
    try {
      const userData = await loginDemo(account.rol)
      navigate(homePathForUser(userData), { replace: true })
    } catch (e) {
      setError(extractError(e))
    } finally {
      setDemoLoading(null)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-linea bg-campo px-4 py-3 text-[15px] text-tinta placeholder-suave focus:border-verde focus:outline-none'

  const anyLoading = loading || demoLoading !== null

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-fondo">
        <Loader2
          className="h-10 w-10 animate-spin text-verde"
          strokeWidth={1.5}
          aria-label="Cargando sesión"
        />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-fondo p-4">
      <button
        type="button"
        onClick={toggleTheme}
        className="fixed right-4 top-[calc(1rem+env(safe-area-inset-top))] rounded-lg border border-linea bg-hoja p-2"
        aria-label={isDark ? 'Modo diurno' : 'Modo nocturno'}
      >
        {isDark ? (
          <Sun
            size={20}
            strokeWidth={1.5}
            className="text-suave"
          />
        ) : (
          <Moon
            size={20}
            strokeWidth={1.5}
            className="text-suave"
          />
        )}
      </button>

      <div className="w-full max-w-sm rounded-xl border border-linea bg-hoja p-8 shadow-sm">
        <img
          src="/logo.png"
          alt="Logo HorecaSO"
          className="mx-auto mb-4 h-20 w-20 rounded-full shadow-md"
        />
        <h1 className="text-center text-3xl font-bold text-verde">
          HorecaSO
        </h1>
        <p className="mb-8 text-center text-sm text-suave">
          ERP de Hostelería
        </p>

        <div className="mb-4">
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-sm font-medium text-suave"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="tu@email.com"
          />
        </div>

        <div className="mb-6">
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-sm font-medium text-suave"
          >
            Contraseña
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            placeholder="••••••••"
          />
        </div>

        {error ? (
          <div
            className="mb-4 flex items-center gap-2 rounded-lg border border-rojo bg-rojo-fondo p-3 text-sm text-rojo"
            role="alert"
          >
            <AlertTriangle size={16} strokeWidth={1.5} className="shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <button
          type="button"
          onClick={handleEntrar}
          disabled={anyLoading}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-verde font-semibold text-white transition-colors hover:bg-verde-fuerte disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? (
            <>
              <Loader2
                className="h-5 w-5 shrink-0 animate-spin"
                strokeWidth={2.5}
                aria-hidden
              />
              <span>Entrando…</span>
            </>
          ) : (
            'Entrar'
          )}
        </button>

        {DEMO_ACCOUNTS.length > 0 ? (
          <>
            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-linea" />
              <span className="text-xs uppercase tracking-wide text-suave">
                o
              </span>
              <div className="h-px flex-1 bg-linea" />
            </div>

            <div className="rounded-xl border border-verde bg-toque p-4">
              <div className="mb-3 flex items-center justify-center gap-2">
                <BriefcaseBusiness
                  size={16}
                  strokeWidth={1.5}
                  className="text-verde"
                />
                <span className="text-sm font-semibold text-verde">
                  Acceso de demostración
                </span>
              </div>
              <p className="mb-3 text-center text-xs text-suave">
                Datos ficticios. Si el servidor estaba dormido, la primera entrada puede tardar hasta un minuto.
              </p>
              <div className="flex flex-col gap-2">
                {DEMO_ACCOUNTS.map((account) => (
                  <button
                    key={account.rol}
                    type="button"
                    onClick={() => handleDemoLogin(account)}
                    disabled={anyLoading}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-linea bg-campo text-[15px] font-medium text-tinta transition-colors hover:border-verde-fuerte hover:bg-toque disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {demoLoading === account.rol ? (
                      <Loader2
                        size={18}
                        strokeWidth={2}
                        className="shrink-0 animate-spin text-verde"
                        aria-hidden
                      />
                    ) : (
                      <account.Icon
                        size={18}
                        strokeWidth={1.5}
                        className="shrink-0 text-verde"
                      />
                    )}
                    <span>{account.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : null}

        <button
          type="button"
          onClick={() => setShowProjectModal(true)}
          className="mt-4 flex h-12 w-full items-center justify-center rounded-lg border border-linea bg-campo text-[15px] font-medium text-tinta transition-colors hover:border-verde-fuerte hover:bg-toque"
        >
          Ver más sobre este proyecto
        </button>
      </div>

      <ProjectInfoModal
        isOpen={showProjectModal}
        onClose={() => setShowProjectModal(false)}
      />
    </div>
  )
}
