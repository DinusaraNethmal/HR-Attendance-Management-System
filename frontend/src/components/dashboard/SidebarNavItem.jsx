import { NavLink } from 'react-router-dom'

function NavIcon({ name }) {
  const commonProps = {
    viewBox: '0 0 24 24',
    fill: 'none',
    className: 'h-5 w-5',
    'aria-hidden': true,
  }

  if (name === 'users') {
    return (
      <svg {...commonProps}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }

  if (name === 'report') {
    return (
      <svg {...commonProps}>
        <path d="M5 3h11l3 3v15H5V3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M15 3v4h4M8 12h8M8 16h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    )
  }

  if (name === 'calendar') {
    return (
      <svg {...commonProps}>
        <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.8" />
        <path d="M8 3v4M16 3v4M3 10h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    )
  }

  if (name === 'history') {
    return (
      <svg {...commonProps}>
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }

  return (
    <svg {...commonProps}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

function SidebarNavItem({ item, isCollapsed, onNavigate }) {
  return (
    <NavLink
      to={item.path}
      onClick={onNavigate}
      className={({ isActive }) =>
        `group flex items-center rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
          isActive
            ? 'bg-primary-teal text-white shadow-lg shadow-primary-teal/20'
            : 'text-slate-300 hover:bg-white/10 hover:text-white'
        } ${isCollapsed ? 'justify-center' : 'gap-3'}`
      }
    >
      <span className="shrink-0">
        <NavIcon name={item.icon} />
      </span>
      <span className={isCollapsed ? 'hidden' : ''}>{item.label}</span>
    </NavLink>
  )
}

export default SidebarNavItem
