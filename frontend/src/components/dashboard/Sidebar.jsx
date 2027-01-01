import { useNavigate } from 'react-router-dom'
import lesstaxiLogo from '../../assets/lesstaxi-logo.png'
import useAuth from '../../context/useAuth'
import { dashboardNavigation } from '../../config/dashboardNavigation'
import SidebarNavItem from './SidebarNavItem'

function Sidebar({ isOpen, isCollapsed, onToggleCollapse, onClose }) {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const navigation =
    dashboardNavigation[user?.role] || dashboardNavigation.employee

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const initials =
    user?.fullName
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'LT'

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col overflow-y-auto border-r border-white/10 bg-navy px-4 py-5 text-white shadow-2xl transition-all duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isCollapsed ? 'w-20' : 'w-72'}`}
      >
        <div className="flex items-center justify-between px-2">
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
            <img
              src={lesstaxiLogo}
              alt="LessTaxi logo"
              className="h-12 w-12 shrink-0 rounded-xl object-contain"
            />
            <div className={isCollapsed ? 'hidden' : ''}>
              <p className="font-display text-lg font-semibold">LessTaxi</p>
              <p className="text-xs text-white/55">HR &amp; Attendance</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-white/70 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="mx-auto mt-5 hidden rounded-lg border border-white/10 bg-white/5 p-2 text-white/70 transition hover:bg-white/10 hover:text-white lg:block"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className={`h-5 w-5 transition-transform ${isCollapsed ? 'rotate-180' : ''}`}
            aria-hidden="true"
          >
            <path d="m14 6-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <nav className="mt-6 space-y-2" aria-label="Primary navigation">
          {navigation.map((item) => (
            <SidebarNavItem
              key={item.path}
              item={item}
              isCollapsed={isCollapsed}
              onNavigate={onClose}
            />
          ))}
        </nav>

        <div className="mt-auto pt-8">
          <div className={`flex items-center rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur-sm ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-teal text-sm font-semibold">
              {initials}
            </div>
            <div className={`min-w-0 flex-1 ${isCollapsed ? 'hidden' : ''}`}>
              <p className="truncate text-sm font-semibold">{user?.fullName}</p>
              <p className="truncate text-xs capitalize text-white/55">{user?.role}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Logout"
            className={`mt-3 flex w-full items-center rounded-xl px-3 py-3 text-sm font-medium text-white/70 transition hover:bg-error/15 hover:text-red-200 ${isCollapsed ? 'justify-center' : 'gap-3'}`}
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
              <path d="M10 17l5-5-5-5M15 12H3M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className={isCollapsed ? 'hidden' : ''}>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
