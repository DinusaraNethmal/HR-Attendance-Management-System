import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import useAuth from '../context/useAuth'
import {
  checkIn,
  checkOut,
  getAttendanceHistory,
  getTodayAttendance,
} from '../services/attendanceService'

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

function getSessionDuration(session) {
  if (!session.checkOut) return null

  return new Date(session.checkOut).getTime() -
    new Date(session.checkIn).getTime()
}

function formatDuration(milliseconds) {
  if (milliseconds === null) return 'In progress'

  const totalMinutes = Math.max(
    0,
    Math.round(milliseconds / (60 * 1000)),
  )
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  return `${hours}h ${String(minutes).padStart(2, '0')}m`
}

function SummaryCard({ title, value, accentClass }) {
  return (
    <div className="card relative overflow-hidden">
      <div className={`absolute inset-y-0 left-0 w-1 ${accentClass}`} />
      <p className="text-sm font-medium text-muted-text">{title}</p>
      <p className="mt-3 text-xl font-semibold text-navy">{value}</p>
    </div>
  )
}

function EmployeeDashboardPage() {
  const { user, token } = useAuth()
  const [todaySessions, setTodaySessions] = useState([])
  const [recentSessions, setRecentSessions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadAttendance = useCallback(async () => {
    setIsLoading(true)
    setError('')

    try {
      const [todayResponse, historyResponse] = await Promise.all([
        getTodayAttendance(token),
        getAttendanceHistory(token, 1, 5),
      ])

      const todayRecords = todayResponse.sessions || []
      const previousRecords = historyResponse.sessions || []

      setTodaySessions(todayRecords)
      setRecentSessions(
        [...todayRecords, ...previousRecords].sort(
          (left, right) =>
            new Date(right.checkIn).getTime() -
            new Date(left.checkIn).getTime(),
        ),
      )
    } catch (requestError) {
      setError(requestError.message || 'Unable to load attendance records.')
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => {
    const timeout = window.setTimeout(loadAttendance, 0)
    return () => window.clearTimeout(timeout)
  }, [loadAttendance])

  const activeSession = todaySessions.find(
    (session) => session.checkOut === null,
  )
  const completedTodaySessions = todaySessions.filter(
    (session) => session.checkOut,
  )

  const todaySummary = useMemo(() => {
    const sortedSessions = [...todaySessions].sort(
      (left, right) =>
        new Date(left.checkIn).getTime() -
        new Date(right.checkIn).getTime(),
    )
    const completedDurations = completedTodaySessions.map(getSessionDuration)
    const totalMilliseconds = completedDurations.reduce(
      (total, duration) => total + duration,
      0,
    )

    return {
      firstCheckIn: sortedSessions[0]?.checkIn || null,
      lastCheckOut:
        completedTodaySessions
          .sort(
            (left, right) =>
              new Date(right.checkOut).getTime() -
              new Date(left.checkOut).getTime(),
          )[0]?.checkOut || null,
      totalMilliseconds,
    }
  }, [completedTodaySessions, todaySessions])

  const handleAttendanceAction = async () => {
    if (isSubmitting) return

    setIsSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const response = activeSession
        ? await checkOut(token)
        : await checkIn(token)

      setSuccess(response.message)
      await loadAttendance()
    } catch (requestError) {
      setError(requestError.message || 'Unable to update attendance.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const currentDate = dateFormatter.format(new Date())

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-navy p-6 text-white shadow-xl sm:p-8">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-teal-accent/15 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-primary-teal/20 blur-3xl" />

        <div className="relative z-10">
          <p className="text-sm font-medium text-teal-accent">{currentDate}</p>
          <h2 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">
            Good morning, {user?.fullName || 'Employee'}!
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/65">
            Record your working time and keep today’s attendance up to date.
          </p>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-error/20 bg-error/10 p-4 text-sm text-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-success/20 bg-success/10 p-4 text-sm text-success" role="status">
          {success}
        </div>
      )}

      {isLoading ? (
        <div className="card animate-pulse">
          <div className="h-5 w-40 rounded bg-slate/10" />
          <div className="mt-5 h-12 w-full rounded bg-slate/10" />
        </div>
      ) : (
        <section className="card relative overflow-hidden">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary-teal/10 blur-3xl" />
          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-medium text-muted-text">Today's attendance</p>
              {activeSession ? (
                <>
                  <h3 className="mt-2 text-2xl font-semibold text-navy">
                    You are currently checked in
                  </h3>
                  <p className="mt-2 text-sm text-muted-text">
                    Checked in at{' '}
                    <span className="font-semibold text-navy">
                      {timeFormatter.format(new Date(activeSession.checkIn))}
                    </span>
                  </p>
                </>
              ) : todaySessions.length > 0 ? (
                <>
                  <h3 className="mt-2 text-2xl font-semibold text-navy">
                    Your work session is complete
                  </h3>
                  <p className="mt-2 text-sm text-muted-text">
                    You can check in again to start another session today.
                  </p>
                </>
              ) : (
                <>
                  <h3 className="mt-2 text-2xl font-semibold text-navy">
                    You haven't checked in yet
                  </h3>
                  <p className="mt-2 text-sm text-muted-text">
                    Start your first attendance session for today.
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleAttendanceAction}
              disabled={isSubmitting}
              className="btn btn-primary min-w-40 py-3"
            >
              {isSubmitting
                ? 'Please wait...'
                : activeSession
                  ? 'Check Out'
                  : 'Check In'}
            </button>
          </div>
        </section>
      )}

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Today's attendance summary">
        <SummaryCard
          title="First Check-in"
          value={
            todaySummary.firstCheckIn
              ? timeFormatter.format(new Date(todaySummary.firstCheckIn))
              : '—'
          }
          accentClass="bg-primary-teal"
        />
        <SummaryCard
          title="Last Check-out"
          value={
            todaySummary.lastCheckOut
              ? timeFormatter.format(new Date(todaySummary.lastCheckOut))
              : '—'
          }
          accentClass="bg-teal-accent"
        />
        <SummaryCard
          title="Total Working Hours Today"
          value={formatDuration(todaySummary.totalMilliseconds)}
          accentClass="bg-warning"
        />
      </section>

      <section className="card overflow-hidden p-0">
        <div className="flex flex-col gap-3 border-b border-slate/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h3 className="text-lg font-semibold text-navy">Recent Attendance</h3>
            <p className="mt-1 text-sm text-muted-text">
              Your most recent attendance sessions
            </p>
          </div>
          <Link
            to="/employee/history"
            className="text-sm font-semibold text-primary-teal transition hover:text-navy"
          >
            View Attendance History →
          </Link>
        </div>

        {recentSessions.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="font-medium text-navy">No attendance records yet</p>
            <p className="mt-1 text-sm text-muted-text">
              Your completed sessions will appear here.
            </p>
          </div>
        ) : (
          <div className="table-container rounded-none border-0">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Check-in</th>
                  <th>Check-out</th>
                  <th>Session duration</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentSessions.map((session) => (
                  <tr key={session._id}>
                    <td className="font-medium text-navy">
                      {dateFormatter.format(new Date(session.checkIn))}
                    </td>
                    <td>{timeFormatter.format(new Date(session.checkIn))}</td>
                    <td>
                      {session.checkOut
                        ? timeFormatter.format(new Date(session.checkOut))
                        : '—'}
                    </td>
                    <td>{formatDuration(getSessionDuration(session))}</td>
                    <td>
                      <span className={`badge ${session.checkOut ? 'badge-success' : 'badge-warning'}`}>
                        {session.checkOut ? 'Completed' : 'In progress'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default EmployeeDashboardPage
