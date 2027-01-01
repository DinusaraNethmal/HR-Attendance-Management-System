import { useCallback, useEffect, useMemo, useState } from 'react'
import useAuth from '../context/useAuth'
import {
  createEmployee,
  deactivateEmployee,
  getEmployees,
  updateEmployee,
} from '../services/employeeService'
import EmployeeModal from '../components/employees/EmployeeModal'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function SummaryCard({ title, value, tone }) {
  return (
    <div className="card relative overflow-hidden">
      <div className={`absolute inset-y-0 left-0 w-1 ${tone}`} />
      <p className="text-sm font-medium text-muted-text">{title}</p>
      <p className="mt-3 text-3xl font-semibold text-navy">{value}</p>
    </div>
  )
}

function EmployeeManagementPage() {
  const { token } = useAuth()
  const [employees, setEmployees] = useState([])
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalState, setModalState] = useState({
    isOpen: false,
    employee: null,
  })
  const [temporaryPassword, setTemporaryPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [modalError, setModalError] = useState('')

  const loadEmployees = useCallback(async () => {
    setIsLoading(true)
    setError('')

    try {
      const response = await getEmployees(token)
      setEmployees(response.employees || [])
    } catch (requestError) {
      setError(requestError.message || 'Unable to load employees.')
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => {
    const timeout = window.setTimeout(loadEmployees, 0)
    return () => window.clearTimeout(timeout)
  }, [loadEmployees])

  const summary = useMemo(() => {
    const active = employees.filter((employee) => employee.isActive).length

    return {
      total: employees.length,
      active,
      inactive: employees.length - active,
    }
  }, [employees])

  const departments = useMemo(
    () =>
      [...new Set(employees.map((employee) => employee.department).filter(Boolean))]
        .sort((left, right) => left.localeCompare(right)),
    [employees],
  )

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase()

    return employees.filter((employee) => {
      const matchesSearch =
        !query ||
        employee.fullName?.toLowerCase().includes(query) ||
        employee.employeeId?.toLowerCase().includes(query)
      const matchesDepartment =
        !departmentFilter ||
        employee.department === departmentFilter

      return matchesSearch && matchesDepartment
    })
  }, [departmentFilter, employees, search])

  const openCreateModal = () => {
    setTemporaryPassword('')
    setModalError('')
    setModalState({ isOpen: true, employee: null })
  }

  const openEditModal = (employee) => {
    setTemporaryPassword('')
    setModalError('')
    setModalState({ isOpen: true, employee })
  }

  const closeModal = () => {
    setTemporaryPassword('')
    setModalError('')
    setModalState({ isOpen: false, employee: null })
  }

  const validateForm = (form) => {
    if (
      !form.fullName.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.department.trim() ||
      !form.designation.trim()
    ) {
      return 'All fields are required.'
    }

    if (!emailPattern.test(form.email.trim())) {
      return 'Enter a valid email address.'
    }

    return ''
  }

  const handleSubmit = async (form) => {
    const validationError = validateForm(form)

    if (validationError) {
      setModalError(validationError)
      return
    }

    setIsSubmitting(true)
    setModalError('')

    try {
      if (modalState.employee) {
        await updateEmployee(
          token,
          modalState.employee._id,
          form,
        )
        closeModal()
      } else {
        const response = await createEmployee(token, form)
        setTemporaryPassword(response.temporaryPassword)
      }

      await loadEmployees()
    } catch (requestError) {
      setModalError(requestError.message || 'Unable to save employee.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeactivate = async (employee) => {
    const confirmed = window.confirm(
      `Deactivate ${employee.fullName}? Their account and attendance history will remain available.`,
    )

    if (!confirmed) return

    try {
      await deactivateEmployee(token, employee._id)
      await loadEmployees()
    } catch (requestError) {
      setError(requestError.message || 'Unable to deactivate employee.')
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="page-title">Employee Management</h2>
          <p className="page-description">
            Manage employee accounts and information.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="btn btn-primary">
          <span aria-hidden="true">+</span>
          Add Employee
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Employee summary">
        <SummaryCard title="Total Employees" value={summary.total} tone="bg-primary-teal" />
        <SummaryCard title="Active Employees" value={summary.active} tone="bg-success" />
        <SummaryCard title="Inactive Employees" value={summary.inactive} tone="bg-warning" />
      </section>

      <section className="card overflow-hidden p-0">
        <div className="flex flex-col gap-4 border-b border-slate/10 p-5 sm:p-6">
          <div>
            <h3 className="text-lg font-semibold text-navy">Employees</h3>
            <p className="mt-1 text-sm text-muted-text">
              Search and manage employee accounts.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px_auto]">
            <div className="relative">
              <svg viewBox="0 0 24 24" fill="none" className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-text" aria-hidden="true">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name or employee ID"
                aria-label="Search employees by name or employee ID"
                className="form-input pl-10 text-navy bg-white border-slate/20 placeholder:text-muted-text/70"
              />
            </div>

            <select
              value={departmentFilter}
              onChange={(event) => setDepartmentFilter(event.target.value)}
              aria-label="Filter employees by department"
              className="form-input text-navy bg-white border-slate/20"
            >
              <option value="">All departments</option>
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>

            {(search || departmentFilter) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setDepartmentFilter('')
                }}
                className="btn btn-secondary"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="m-5 rounded-xl border border-error/20 bg-error/10 p-4 text-sm text-error" role="alert">
            {error}
            <button type="button" onClick={loadEmployees} className="ml-2 font-semibold underline">
              Try again
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-14 animate-pulse rounded-lg bg-slate/10" />
            ))}
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-medium text-navy">No employees found</p>
            <p className="mt-1 text-sm text-muted-text">
              {search || departmentFilter
                ? 'Try a different search term or department.'
                : 'Create your first employee account.'}
            </p>
          </div>
        ) : (
          <div className="table-container rounded-none border-0">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee._id}>
                    <td className="font-medium text-navy">{employee.employeeId}</td>
                    <td className="font-medium text-navy">{employee.fullName}</td>
                    <td>{employee.email}</td>
                    <td>{employee.phone || '—'}</td>
                    <td>{employee.department || '—'}</td>
                    <td>{employee.designation || '—'}</td>
                    <td>
                      <span className={`badge ${employee.isActive ? 'badge-success' : 'badge-neutral'}`}>
                        {employee.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(employee)}
                          className="rounded-lg px-3 py-1.5 text-sm font-semibold text-primary-teal transition hover:bg-primary-teal/10"
                        >
                          Edit
                        </button>
                        {employee.isActive && (
                          <button
                            type="button"
                            onClick={() => handleDeactivate(employee)}
                            className="rounded-lg px-3 py-1.5 text-sm font-semibold text-error transition hover:bg-error/10"
                          >
                            Deactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modalState.isOpen && (
        <EmployeeModal
          employee={modalState.employee}
          temporaryPassword={temporaryPassword}
          isSubmitting={isSubmitting}
          error={modalError}
          onSubmit={handleSubmit}
          onClose={closeModal}
        />
      )}
    </div>
  )
}

export default EmployeeManagementPage
