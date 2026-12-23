import {
  ArrowLeft,
  ChefHat,
  Moon,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Loader from '../../components/shared/Loader'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import KdsColumnaEstado from './components/KdsColumnaEstado'
import { useKdsComandas } from './hooks/useKdsComandas'
import { ICON, tituloKdsPorRol } from './kdsHelpers'

export default function KDSPage() {
  const { isDark, toggleTheme } = useTheme()
  const { user } = useAuth()
  const navigate = useNavigate()
  const rol = user?.rol || user?.role

  const k = useKdsComandas()

  if (k.loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-fondo">
        <Loader />
      </div>
    )
  }

  return (
    <div className="flex h-screen min-h-0 flex-col bg-fondo">
      <header className="sticky top-0 z-20 shrink-0 border-b border-linea bg-hoja">
        <div className="h-header-safe grid grid-cols-[3rem_1fr_3rem] items-center px-2 sm:px-3">
          <div className="flex justify-start">
            <button
              type="button"
              onClick={() => navigate('/menu')}
              className="flex h-12 w-12 items-center justify-center rounded-lg text-tinta hover:bg-toque"
              aria-label="Volver al menú"
            >
              <ArrowLeft size={20} strokeWidth={1.5} />
              <span className="sr-only">Atrás</span>
            </button>
          </div>
          <h1 className="min-w-0 truncate px-1 text-center text-lg font-bold text-tinta">
            {tituloKdsPorRol(rol)}
          </h1>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-12 w-12 items-center justify-center rounded-lg text-suave hover:bg-toque"
              aria-label={isDark ? 'Modo diurno' : 'Modo nocturno'}
            >
              {isDark ? (
                <Sun size={20} strokeWidth={1.5} />
              ) : (
                <Moon size={20} strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-linea px-3 py-2">
          <div className="flex items-center gap-2 text-[15px] text-suave">
            <ChefHat {...ICON} className="h-5 w-5 text-verde" aria-hidden />
            <span className="relative flex h-2.5 w-2.5">
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                  k.pollError ? 'bg-rojo' : 'bg-verde'
                }`}
              />
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                  k.pollError ? 'bg-rojo' : 'bg-verde'
                }`}
              />
            </span>
            <span>
              Actualizado hace {k.secText}
              {k.pollError ? (
                <WifiOff
                  {...ICON}
                  className="ml-1 inline h-4 w-4 text-rojo"
                  aria-hidden
                />
              ) : (
                <Wifi
                  {...ICON}
                  className="ml-1 inline h-4 w-4 text-verde"
                  aria-hidden
                />
              )}
            </span>
          </div>
          <p className="text-sm font-medium text-tinta">
            <span className="text-aviso">
              {k.stats.platos_pendientes}
            </span>{' '}
            pend. ·{' '}
            <span className="text-info">
              {k.stats.platos_preparando}
            </span>{' '}
            prep. ·{' '}
            <span className="text-verde">
              {k.stats.platos_listos_recogida}
            </span>{' '}
            listos ·{' '}
            <span className="text-verde">
              {k.stats.platos_completados}
            </span>{' '}
            salieron
          </p>
        </div>
        {k.error ? (
          <div
            className="mx-3 mb-2 rounded-lg border border-rojo bg-rojo-fondo px-3 py-2 text-sm text-rojo"
            role="alert"
          >
            {k.error}
          </div>
        ) : null}
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto max-w-[1920px]">
          <KdsColumnaEstado
            comandas={k.comandas}
            cambiarEstado={k.cambiarEstado}
            rol={rol}
          />
        </div>
      </main>
    </div>
  )
}
