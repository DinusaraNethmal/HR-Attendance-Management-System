import { useEffect, useMemo, useState } from 'react'
import { getAllAttendanceHistory } from '../services/attendanceService'
import useAuth from '../context/useAuth'

const COLOMBO_TIME_ZONE = 'Asia/Colombo'

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: COLOMBO_TIME_ZONE,
  weekday: 'short',
  year: 'numeric',
  month: 'short',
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

function getSessionDuration(session) {
  if (!session.checkOut) return null

  return (
    new Date(session.checkOut).getTime() -
    new Date(session.checkIn).getTime()
  )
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

function SummaryCard({ title, value, tone }) {
  return (
    <div className="card relative overflow-hidden">
      <div className={`absolute inset-y-0 left-0 w-1 ${tone}`} />
      <p className="text-sm font-medium text-muted-text">{title}</p>
      <p className="mt-3 text-2xl font-semibold text-navy">{value}</p>
    </div>
  )
}

function EmployeeAttendanceHistoryPage() {
  const { token } = useAuth()
  const [sessions, setSessions] = useState([])
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [appliedFilters, setAppliedFilters] = useState({
    startDate: '',
    endDate: '',
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadHistory() {
      setIsLoading(true)
      setError('')

      try {
        const history = await getAllAttendanceHistory(token)

        if (isMounted) {
          setSessions(history)
        }
      } catch (requestError) {
        if (isMounted) {
          setError(requestError.message || 'Unable to load attendance history.')
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    const timeout = window.setTimeout(loadHistory, 0)

    return () => {
      isMounted = false
      window.clearTimeout(timeout)
    }
  }, [token])

  const filteredSessions = useMemo(
    () =>
      sessions.filter((session) => {
        const date = getColomboDateKey(session.checkIn)

        if (appliedFilters.startDate && date < appliedFilters.startDate) {
          return false
        }

        if (appliedFilters.endDate && date > appliedFilters.endDate) {
          return false
        }

        return true
      }),
    [appliedFilters, sessions],
  )

  const summary = useMemo(() => {
    const completedSessions = filteredSessions.filter(
      (session) => session.checkOut,
    )
    const totalMilliseconds = completedSessions.reduce(
      (total, session) =>
        total + getSessionDuration(session),
      0,
    )
    const attendanceDays = new Set(
      filteredSessions.map((session) =>
        getColomboDateKey(session.checkIn),
      ),
    ).size

    return {
      totalMilliseconds,
      attendanceDays,
      totalSessions: filteredSessions.length,
    }
  }, [filteredSessions])

  const handleFilter = (event) => {
    event.preventDefault()
    setError('')

    if (
      startDate &&
      endDate &&
      startDate > endDate
    ) {
      setError('Start date cannot be after end date.')
      return
    }

    setAppliedFilters({
      startDate,
      endDate,
    })
  }

  const handleClear = () => {
    setStartDate('')
    setEndDate('')
    setAppliedFilters({
      startDate: '',
      endDate: '',
    })
    setError('')
  }

  const groupedSessions = useMemo(
    () =>
      filteredSessions.reduce((groups, session) => {
        const date = getColomboDateKey(session.checkIn)

        if (!groups[date]) {
          groups[date] = []
        }

        groups[date].push(session)
        return groups
      }, {}),
    [filteredSessions],
  )

  const groupedDates = Object.keys(groupedSessions).sort(
    (left, right) => right.localeCompare(left),
  )

  return (
    <div className="space-y-6">
      <section>
        <h2 className="page-title">My Attendance</h2>
        <p className="page-description">
          View all of your attendance records, including today.
        </p>
      </section>

      <section className="card">
        <form onSubmit={handleFilter}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[220px_220px_auto] lg:items-end">
            <label>
              <span className="form-label text-slate">Start Date</span>
              <input
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="form-input text-navy bg-white border-slate/20"
              />
            </label>

            <label>
              <span className="form-label text-slate">End Date</span>
              <input
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="form-input text-navy bg-white border-slate/20"
              />
            </label>

            <div className="flex gap-3">
              <button type="submit" className="btn btn-primary flex-1 lg:flex-none">
                Filter
              </button>
              <button type="button" onClick={handleClear} className="btn btn-secondary">
                Clear Filters
              </button>
            </div>
          </div>
        </form>
      </section>

      {error && (
        <div className="rounded-xl border border-error/20 bg-error/10 p-4 text-sm text-error" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="card animate-pulse">
              <div className="h-4 w-28 rounded bg-slate/10" />
              <div className="mt-5 h-8 w-20 rounded bg-slate/10" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <SummaryCard
              title="Total Working Hours"
              value={formatDuration(summary.totalMilliseconds)}
              tone="bg-primary-teal"
            />
            <SummaryCard
              title="Total Attendance Days"
              value={summary.attendanceDays}
              tone="bg-teal-accent"
            />
            <SummaryCard
              title="Total Attendance Sessions"
              value={summary.totalSessions}
              tone="bg-warning"
            />
          </section>

          <section className="card overflow-hidden p-0">
            {filteredSessions.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <p className="font-medium text-navy">No attendance records found</p>
                <p className="mt-1 text-sm text-muted-text">
                  Try a different date range or clear the filters.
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
                    {groupedDates.map((date) =>
                      groupedSessions[date].map((session, index) => (
                        <tr key={session._id}>
                          {index === 0 && (
                            <td
                              rowSpan={groupedSessions[date].length}
                              className="font-medium text-navy"
                            >
                              {dateFormatter.format(
                                new Date(`${date}T12:00:00+05:30`),
                              )}
                            </td>
                          )}
                          <td>
                            {timeFormatter.format(new Date(session.checkIn))}
                          </td>
                          <td>
                            {session.checkOut
                              ? timeFormatter.format(new Date(session.checkOut))
                              : '—'}
                          </td>
                          <td>{formatDuration(getSessionDuration(session))}</td>
                          <td>
                            <span
                              className={`badge ${
                                session.checkOut
                                  ? 'badge-success'
                                  : 'badge-warning'
                              }`}
                            >
                              {session.checkOut ? 'Completed' : 'In Progress'}
                            </span>
                          </td>
                        </tr>
                      )),
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default EmployeeAttendanceHistoryPage
