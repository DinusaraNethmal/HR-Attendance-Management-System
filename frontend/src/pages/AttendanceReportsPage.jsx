import { useEffect, useMemo, useState } from 'react'
import useAuth from '../context/useAuth'
import {
  getAttendanceReport,
  getEmployees,
} from '../services/employeeService'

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
  second: '2-digit',
  hour12: true,
})

function getCurrentMonth() {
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

  return `${wholeHours}h ${String(minutes).padStart(2, '0')}m`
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

function AttendanceReportsPage() {
  const { token } = useAuth()
  const [employees, setEmployees] = useState([])
  const [employeeId, setEmployeeId] = useState('')
  const [month, setMonth] = useState(getCurrentMonth())
  const [report, setReport] = useState(null)
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadEmployees() {
      setIsLoadingEmployees(true)

      try {
        const response = await getEmployees(token)

        if (isMounted) {
          setEmployees(response.employees || [])
        }
      } catch (requestError) {
        if (isMounted) {
          setError(requestError.message || 'Unable to load employees.')
        }
      } finally {
        if (isMounted) setIsLoadingEmployees(false)
      }
    }

    loadEmployees()

    return () => {
      isMounted = false
    }
  }, [token])

  const sessionCount = useMemo(
    () =>
      report?.days?.reduce(
        (count, day) => count + day.sessions.length,
        0,
      ) || 0,
    [report],
  )

  const handleGenerate = async (event) => {
    event.preventDefault()
    setError('')

    if (!employeeId) {
      setError('Select an employee before generating a report.')
      return
    }

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      setError('Select a valid month.')
      return
    }

    setIsGenerating(true)

    try {
      const response = await getAttendanceReport(token, employeeId, month)
      setReport(response)
    } catch (requestError) {
      setReport(null)
      setError(requestError.message || 'Unable to generate attendance report.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleClear = () => {
    setEmployeeId('')
    setMonth(getCurrentMonth())
    setReport(null)
    setError('')
  }

  const handleCsvExport = () => {
    if (!report) return

    const rows = [
      ['Date', 'Employee', 'Employee ID', 'Check-in', 'Check-out', 'Session duration', 'Daily total hours'],
    ]

    report.days.forEach((day) => {
      day.sessions.forEach((session) => {
        rows.push([
          day.date,
          report.employee.fullName,
          report.employee.employeeId,
          timeFormatter.format(new Date(session.checkIn)),
          session.checkOut
            ? timeFormatter.format(new Date(session.checkOut))
            : 'Open',
          session.checkOut
            ? `${session.durationHours} hours`
            : 'In progress',
          `${day.totalHours} hours`,
        ])
      })
    })

    const csv = rows
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replaceAll('"', '""')}"`,
          )
          .join(','),
      )
      .join('\n')
    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8;' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = `attendance-${report.employee.employeeId}-${report.month}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <section>
        <h2 className="page-title">Attendance Reports</h2>
        <p className="page-description">
          View and monitor employee attendance records.
        </p>
      </section>

      <section className="card">
        <form onSubmit={handleGenerate} noValidate>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px_auto] lg:items-end">
            <label>
              <span className="form-label text-slate">Employee</span>
              <select
                value={employeeId}
                onChange={(event) => setEmployeeId(event.target.value)}
                disabled={isLoadingEmployees}
                className="form-input text-navy bg-white border-slate/20"
              >
                <option value="">
                  {isLoadingEmployees ? 'Loading employees...' : 'Select an employee'}
                </option>
                {employees.map((employee) => (
                  <option key={employee._id} value={employee._id}>
                    {employee.fullName} — {employee.employeeId}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="form-label text-slate">Month</span>
              <input
                type="month"
                value={month}
                onChange={(event) => setMonth(event.target.value)}
                className="form-input text-navy bg-white border-slate/20"
              />
            </label>

            <div className="flex gap-3">
              <button type="submit" disabled={isGenerating} className="btn btn-primary flex-1 lg:flex-none">
                {isGenerating ? 'Generating...' : 'Generate Report'}
              </button>
              <button type="button" onClick={handleClear} className="btn btn-secondary">
                Clear
              </button>
            </div>
          </div>
        </form>

        {error && (
          <div className="mt-4 rounded-xl border border-error/20 bg-error/10 p-4 text-sm text-error" role="alert">
            {error}
          </div>
        )}
      </section>

      {isGenerating && (
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="card animate-pulse">
              <div className="h-4 w-28 rounded bg-slate/10" />
              <div className="mt-5 h-8 w-20 rounded bg-slate/10" />
            </div>
          ))}
        </div>
      )}

      {report && !isGenerating && (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <SummaryCard
              title="Days with Attendance"
              value={report.days.length}
              tone="bg-primary-teal"
            />
            <SummaryCard
              title="Monthly Working Hours"
              value={formatHours(report.monthlyTotalHours)}
              tone="bg-teal-accent"
            />
            <SummaryCard
              title="Attendance Sessions"
              value={sessionCount}
              tone="bg-warning"
            />
          </section>

          <section className="card overflow-hidden p-0">
            <div className="flex flex-col gap-3 border-b border-slate/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h3 className="text-lg font-semibold text-navy">
                  {report.employee.fullName}
                </h3>
                <p className="mt-1 text-sm text-muted-text">
                  {report.employee.employeeId} · {report.month}
                </p>
              </div>
              {report.days.length > 0 && (
                <button type="button" onClick={handleCsvExport} className="btn btn-secondary">
                  Export CSV
                </button>
              )}
            </div>

            {report.days.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <p className="font-medium text-navy">No attendance records found</p>
                <p className="mt-1 text-sm text-muted-text">
                  There are no attendance sessions for the selected employee and month.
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
                      <th>Daily total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.days.map((day) =>
                      day.sessions.map((session, index) => (
                        <tr key={session.id}>
                          {index === 0 && (
                            <td rowSpan={day.sessions.length} className="font-medium text-navy">
                              {dateFormatter.format(new Date(`${day.date}T12:00:00+05:30`))}
                            </td>
                          )}
                          <td>{timeFormatter.format(new Date(session.checkIn))}</td>
                          <td>
                            {session.checkOut
                              ? timeFormatter.format(new Date(session.checkOut))
                              : <span className="badge badge-warning">Open session</span>}
                          </td>
                          <td>
                            {session.checkOut
                              ? formatHours(session.durationHours)
                              : 'Not available'}
                          </td>
                          {index === 0 && (
                            <td rowSpan={day.sessions.length} className="font-semibold text-navy">
                              {formatHours(day.totalHours)}
                            </td>
                          )}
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

export default AttendanceReportsPage
