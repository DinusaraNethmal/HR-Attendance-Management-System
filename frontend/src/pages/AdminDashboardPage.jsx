import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import useAuth from '../context/useAuth'
import { getAdminDashboardData } from '../services/dashboardService'

const COLOMBO_TIME_ZONE = 'Asia/Colombo'

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: COLOMBO_TIME_ZONE,
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

const timeFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: COLOMBO_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
})

function getColomboDateKey(date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: COLOMBO_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(date))
}

function getCurrentColomboMonth() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: COLOMBO_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value]),
  )

  return `${values.year}-${values.month}`
}

function formatHours(hours) {
  const wholeHours = Math.floor(hours)
  const minutes = Math.round((hours - wholeHours) * 60)

  if (wholeHours === 0 && minutes === 0) return '0h 00m'
  return `${wholeHours}h ${String(minutes).padStart(2, '0')}m`
}

function StatCard({ title, value, icon, accentClass, iconClass }) {
  return (
    <div className="card relative overflow-hidden">
      <div className={`absolute inset-y-0 left-0 w-1 ${accentClass}`} />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-text">{title}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-navy">
            {value}
          </p>
        </div>
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}>
          {icon}
        </span>
      </div>
    </div>
  )
}

function DashboardIcon({ name }) {
  const props = {
    viewBox: '0 0 24 24',
    fill: 'none',
    className: 'h-5 w-5',
    'aria-hidden': true,
  }

  if (name === 'users') {
    return (
      <svg {...props}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }

  if (name === 'active') {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
        <path d="m8 12 2.5 2.5L16 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }

  if (name === 'clock') {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }

  return (
    <svg {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 3v4M16 3v4M3 10h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function AdminDashboardPage() {
  const { user, token } = useAuth()
  const [employees, setEmployees] = useState([])
  const [reports, setReports] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadDashboard() {
      setIsLoading(true)
      setError('')

      try {
        const data = await getAdminDashboardData(
          token,
          getCurrentColomboMonth(),
        )

        if (isMounted) {
          setEmployees(data.employees)
          setReports(data.reports)
        }
      } catch (requestError) {
        if (isMounted) {
          setError(requestError.message || 'Unable to load dashboard data.')
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    loadDashboard()

    return () => {
      isMounted = false
    }
  }, [token])

  const todayKey = getColomboDateKey(new Date())

  const dashboard = useMemo(() => {
    const todayRecords = reports.flatMap((report) => {
      const day = report.days?.find((entry) => entry.date === todayKey)

      if (!day) return []

      return [{
        employee: report.employee,
        sessions: day.sessions,
        totalHours: day.totalHours,
      }]
    })

    const activeEmployees = employees.filter((employee) => employee.isActive).length
    const currentlyCheckedIn = todayRecords.filter((record) =>
      record.sessions.some((session) => session.isOpen),
    ).length

    return {
      todayRecords,
      activeEmployees,
      currentlyCheckedIn,
      checkedInToday: todayRecords.length,
    }
  }, [employees, reports, todayKey])

  const currentDate = dateFormatter.format(new Date())

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-navy p-6 text-white shadow-xl sm:p-8">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-teal-accent/15 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-primary-teal/20 blur-3xl" />

        <div className="relative z-10">
          <p className="text-sm font-medium text-teal-accent">{currentDate}</p>
          <h2 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">
            Welcome back, {user?.fullName || 'Admin'}!
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/65">
            Monitor employee activity and keep attendance records clear and up to date.
          </p>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-error/20 bg-error/10 p-4 text-sm text-error" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="card animate-pulse">
              <div className="h-4 w-28 rounded bg-slate/10" />
              <div className="mt-5 h-8 w-16 rounded bg-slate/10" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Attendance summary">
            <StatCard
              title="Total Employees"
              value={employees.length}
              accentClass="bg-primary-teal"
              iconClass="bg-primary-teal/10 text-primary-teal"
              icon={<DashboardIcon name="users" />}
            />
            <StatCard
              title="Active Employees"
              value={dashboard.activeEmployees}
              accentClass="bg-success"
              iconClass="bg-success/10 text-success"
              icon={<DashboardIcon name="active" />}
            />
            <StatCard
              title="Currently Checked In"
              value={dashboard.currentlyCheckedIn}
              accentClass="bg-teal-accent"
              iconClass="bg-teal-accent/10 text-teal-accent"
              icon={<DashboardIcon name="clock" />}
            />
            <StatCard
              title="Checked In Today"
              value={dashboard.checkedInToday}
              accentClass="bg-warning"
              iconClass="bg-warning/10 text-warning"
              icon={<DashboardIcon name="calendar" />}
            />
          </section>

          <section className="card overflow-hidden p-0">
            <div className="flex flex-col gap-3 border-b border-slate/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h3 className="text-lg font-semibold text-navy">Today's Attendance Overview</h3>
                <p className="mt-1 text-sm text-muted-text">
                  Attendance activity for {currentDate}
                </p>
              </div>
              <Link
                to="/admin/reports"
                className="text-sm font-semibold text-primary-teal transition hover:text-navy"
              >
                View All Reports →
              </Link>
            </div>

            {dashboard.todayRecords.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="font-medium text-navy">No attendance records today</p>
                <p className="mt-1 text-sm text-muted-text">
                  Employee check-ins will appear here.
                </p>
              </div>
            ) : (
              <div className="table-container rounded-none border-0">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Employee ID</th>
                      <th>First check-in</th>
                      <th>Last check-out</th>
                      <th>Total hours</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.todayRecords.map((record) => {
                      const sortedSessions = [...record.sessions].sort(
                        (left, right) =>
                          new Date(left.checkIn) - new Date(right.checkIn),
                      )
                      const firstCheckIn = sortedSessions[0]?.checkIn
                      const completedSessions = sortedSessions.filter(
                        (session) => session.checkOut,
                      )
                      const lastCheckOut =
                        completedSessions[completedSessions.length - 1]?.checkOut
                      const isCurrentlyCheckedIn = sortedSessions.some(
                        (session) => session.isOpen,
                      )

                      return (
                        <tr key={record.employee._id}>
                          <td>
                            <p className="font-medium text-navy">
                              {record.employee.fullName}
                            </p>
                          </td>
                          <td>{record.employee.employeeId || '—'}</td>
                          <td>
                            {firstCheckIn
                              ? timeFormatter.format(new Date(firstCheckIn))
                              : '—'}
                          </td>
                          <td>
                            {lastCheckOut
                              ? timeFormatter.format(new Date(lastCheckOut))
                              : '—'}
                          </td>
                          <td>{formatHours(record.totalHours)}</td>
                          <td>
                            <span
                              className={`badge ${
                                isCurrentlyCheckedIn
                                  ? 'badge-success'
                                  : 'badge-neutral'
                              }`}
                            >
                              {isCurrentlyCheckedIn
                                ? 'Checked In'
                                : 'Checked Out'}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card">
            <div className="mb-5">
              <h3 className="text-lg font-semibold text-navy">Quick Actions</h3>
              <p className="mt-1 text-sm text-muted-text">
                Common administrative tasks
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Link to="/admin/employees" className="btn btn-primary">
                Add Employee
              </Link>
              <Link to="/admin/employees" className="btn btn-secondary">
                View Employees
              </Link>
              <Link to="/admin/reports" className="btn btn-secondary">
                View Attendance Reports
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export default AdminDashboardPage
