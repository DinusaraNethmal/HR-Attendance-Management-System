import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import ChangePasswordPage from './pages/ChangePasswordPage'
import ProtectedRoute from './components/auth/ProtectedRoute'
import PasswordRequiredRoute from './components/auth/PasswordRequiredRoute'
import DashboardLayout from './components/dashboard/DashboardLayout'
import AdminDashboardPage from './pages/AdminDashboardPage'
import EmployeeManagementPage from './pages/EmployeeManagementPage'
import AttendanceReportsPage from './pages/AttendanceReportsPage'
import EmployeeDashboardPage from './pages/EmployeeDashboardPage'
import EmployeeAttendanceHistoryPage from './pages/EmployeeAttendanceHistoryPage'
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
        <Route element={<DashboardLayout />}>
          <Route
            path="/admin/dashboard"
            element={<AdminDashboardPage />}
          />
          <Route
            path="/admin/employees"
            element={<EmployeeManagementPage />}
          />
          <Route
            path="/admin/reports"
            element={<AttendanceReportsPage />}
          />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['employee']} />}>
        <Route element={<DashboardLayout />}>
          <Route
            path="/employee/dashboard"
            element={<EmployeeDashboardPage />}
          />
          <Route
            path="/employee/attendance"
            element={<EmployeeAttendanceHistoryPage />}
          />
          <Route
            path="/employee/history"
            element={<EmployeeAttendanceHistoryPage />}
          />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
