import { Navigate, Outlet } from 'react-router-dom'
import useAuth from '../../context/useAuth'

function PasswordRequiredRoute() {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!user?.mustChangePassword) {
    const destination =
      user?.role === 'admin'
        ? '/admin/dashboard'
        : '/employee/dashboard'

    return <Navigate to={destination} replace />
  }

  return <Outlet />
}

export default PasswordRequiredRoute
