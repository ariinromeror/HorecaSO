import { useCallback } from 'react'
import { LogOut, Moon, Sun, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import SidebarNav from './SidebarNav'

function SidebarContent({ onClose }) {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const inicial =
    user?.nombre?.trim()?.charAt(0)?.toUpperCase() || '?'

  const handleLogout = useCallback(() => {
    logout()
    navigate('/login')
    onClose?.()
  }, [logout, navigate, onClose])

  return (
    <>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-[calc(1rem+env(safe-area-inset-top))] rounded-lg p-1 text-suave hover:bg-toque md:hidden"
          aria-label="Cerrar menú"
        >
          <X size={22} strokeWidth={1.5} />
        </button>
      ) : null}

      <div className="relative flex shrink-0 items-center justify-between gap-2 border-b border-linea p-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold text-verde">HorecaSO</h1>
          <p className="text-xs text-suave">
            ERP Hostelería
          </p>
        </div>
      </div>

      <SidebarNav onClose={onClose} />

      <div className="shrink-0 space-y-1 border-t border-linea p-3">
        <div className="flex items-center gap-3 px-1 py-2">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-toque text-sm font-bold text-verde"
            aria-hidden
          >
            {inicial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-tinta">
              {user?.nombre || 'Usuario'}
            </p>
            <p className="truncate text-xs text-suave">
              {user?.rol || '—'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-suave transition-colors hover:bg-toque"
        >
          {isDark ? (
            <Sun size={20} strokeWidth={1.5} className="shrink-0" />
          ) : (
            <Moon size={20} strokeWidth={1.5} className="shrink-0" />
          )}
          <span>{isDark ? 'Modo diurno' : 'Modo nocturno'}</span>
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-rojo transition-colors hover:bg-rojo-fondo"
        >
          <LogOut size={20} strokeWidth={1.5} className="shrink-0" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </>
  )
}

export default function Sidebar({ isOpen, onClose }) {
  const isDrawer = typeof isOpen === 'boolean'

  if (isDrawer) {
    return (
      <div
        className="pt-safe fixed inset-y-0 left-0 z-50 flex h-full w-64 flex-col border-r border-linea bg-hoja md:hidden"
        style={{
          transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 300ms',
        }}
      >
        <SidebarContent onClose={onClose} />
      </div>
    )
  }

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-full w-64 flex-col border-r border-linea bg-hoja md:flex">
      <SidebarContent />
    </aside>
  )
}
