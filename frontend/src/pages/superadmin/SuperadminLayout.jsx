import { useCallback, useState } from 'react'
import {
  Building2,
  LogOut,
  Menu,
  Moon,
  ScrollText,
  Sun,
  X,
  FileText,
} from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

const NAV = [
  { to: '/superadmin/tenants', label: 'Tenants', Icon: Building2 },
  { to: '/superadmin/logs', label: 'Logs plataforma', Icon: ScrollText },
  {
    to: '/superadmin/acuerdo-comercial',
    label: 'Acuerdo comercial',
    Icon: FileText,
  },
]

function NavItems({ onNavigate }) {
  const location = useLocation()
  return (
    <nav className="flex flex-col gap-1 px-2 py-3">
      {NAV.map(({ to, label, Icon }) => {
        const active =
          to === '/superadmin/tenants'
            ? location.pathname.startsWith('/superadmin/tenants')
            : location.pathname.startsWith(to)
        return (
          <NavLink
            key={to}
            to={to}
            end={to !== '/superadmin/tenants'}
            onClick={() => onNavigate?.()}
            className={[
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              active
                ? 'border-l-[3px] border-verde bg-toque pl-[9px] text-verde'
                : 'border-l-[3px] border-transparent pl-3 text-suave hover:bg-toque',
            ].join(' ')}
          >
            <Icon size={20} strokeWidth={1.5} className="shrink-0" />
            <span>{label}</span>
          </NavLink>
        )
      })}
    </nav>
  )
}

function SidebarPanel({ onClose, mobile }) {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const handleLogout = useCallback(() => {
    logout()
    navigate('/login')
    onClose?.()
  }, [logout, navigate, onClose])

  const inicial =
    user?.nombre?.trim()?.charAt(0)?.toUpperCase() || '?'

  return (
    <>
      {mobile ? (
        <div className="relative flex items-center justify-between border-b border-linea p-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-suave">
              Panel Plataforma
            </p>
            <p className="text-lg font-bold text-verde">HorecaSO</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-suave hover:bg-toque"
            aria-label="Cerrar menú"
          >
            <X size={22} strokeWidth={1.5} />
          </button>
        </div>
      ) : (
        <div className="border-b border-linea p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-suave">
            Panel Plataforma
          </p>
          <p className="text-lg font-bold text-verde">HorecaSO</p>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto">
        <NavItems onNavigate={onClose} />
      </div>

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

export default function SuperadminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-fondo">
      <aside className="fixed left-0 top-0 z-40 hidden h-full w-56 flex-col border-r border-linea bg-hoja sm:w-64 md:flex">
        <div className="flex h-full flex-col">
          <SidebarPanel mobile={false} />
        </div>
      </aside>

      <div
        className="fixed inset-y-0 left-0 z-50 flex h-full w-56 flex-col border-r border-linea bg-hoja sm:w-64 md:hidden"
        style={{
          transform: drawerOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 300ms ease',
        }}
      >
        <SidebarPanel onClose={() => setDrawerOpen(false)} mobile />
      </div>

      {drawerOpen ? (
        <div
          role="presentation"
          className="fixed inset-0 z-40 bg-tinta/60 md:hidden"
          onClick={() => setDrawerOpen(false)}
          onKeyDown={(e) => e.key === 'Escape' && setDrawerOpen(false)}
        />
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden md:ml-64">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-linea bg-hoja px-4 md:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="rounded-lg p-1 hover:bg-toque"
            aria-label="Abrir menú"
          >
            <Menu
              size={22}
              strokeWidth={1.5}
              className="text-suave"
            />
          </button>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-tinta">
              Panel Plataforma
            </p>
          </div>
        </header>

        <header className="hidden border-b border-linea bg-hoja px-7 py-5 md:block">
          <h1 className="text-xl font-bold text-tinta">
            Panel Plataforma
          </h1>
          <p className="mt-1 text-sm text-suave">
            Gestión de tenants y auditoría
          </p>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto p-4 md:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
