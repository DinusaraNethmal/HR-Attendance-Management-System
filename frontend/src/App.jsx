import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import ChangePasswordPage from './pages/ChangePasswordPage'
import PlaceholderDashboard from './pages/PlaceholderDashboard'
import ProtectedRoute from './components/auth/ProtectedRoute'
import PasswordRequiredRoute from './components/auth/PasswordRequiredRoute'
import useAuth from './context/useAuth'

function App() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleLogin = async (credentials) => {
    const { user } = await login(credentials)

    if (user.mustChangePassword) {
      navigate('/change-password', { replace: true })
      return
    }

    navigate(
      user.role === 'admin'
        ? '/admin/dashboard'
        : '/employee/dashboard',
      { replace: true },
    )
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />

      <Route element={<PasswordRequiredRoute />}>
        <Route path="/change-password" element={<ChangePasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route
          path="/admin/dashboard"
          element={<PlaceholderDashboard title="Admin Dashboard" />}
        />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['employee']} />}>
        <Route
          path="/employee/dashboard"
          element={<PlaceholderDashboard title="Employee Dashboard" />}
        />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
