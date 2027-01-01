import useAuth from '../../context/useAuth'

function Topbar({ title, onMenuClick }) {
  const { user } = useAuth()

  const initials =
    user?.fullName
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'LT'

  return (
    <header className="sticky top-0 z-30 border-b border-slate/10 bg-white/85 backdrop-blur-xl">
      <div className="flex h-20 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation"
            className="rounded-xl border border-slate/10 bg-white p-2.5 text-slate transition hover:bg-background lg:hidden"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>

          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-muted-text">
              LessTaxi / Workspace
            </p>
            <h1 className="truncate text-lg font-semibold text-navy sm:text-xl">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="max-w-44 truncate text-sm font-semibold text-navy">
              {user?.fullName}
            </p>
            <p className="text-xs capitalize text-muted-text">{user?.role}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-teal text-sm font-semibold text-white shadow-md shadow-primary-teal/20">
            {initials}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Topbar
