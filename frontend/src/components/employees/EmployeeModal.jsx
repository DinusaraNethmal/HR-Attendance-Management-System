import { useState } from 'react'

const emptyForm = {
  fullName: '',
  email: '',
  phone: '',
  department: '',
  designation: '',
}

function EmployeeModal({
  employee,
  temporaryPassword,
  isSubmitting,
  error,
  onSubmit,
  onClose,
}) {
  const [form, setForm] = useState(() =>
    employee
      ? {
          fullName: employee.fullName || '',
          email: employee.email || '',
          phone: employee.phone || '',
          department: employee.department || '',
          designation: employee.designation || '',
        }
      : emptyForm,
  )

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit(form)
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-navy/70 px-4 py-8 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="employee-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl border border-slate/10 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate/10 px-6 py-5">
          <div>
            <h2 id="employee-modal-title" className="text-xl font-semibold text-navy">
              {temporaryPassword
                ? 'Employee created'
                : employee
                  ? 'Edit employee'
                  : 'Add employee'}
            </h2>
            <p className="mt-1 text-sm text-muted-text">
              {temporaryPassword
                ? 'Share the temporary password securely.'
                : employee
                  ? 'Update employee account information.'
                  : 'Create a new employee account.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-muted-text transition hover:bg-background hover:text-navy"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {temporaryPassword ? (
          <div className="p-6">
            <div className="rounded-xl border border-warning/20 bg-warning/10 p-4">
              <p className="text-sm font-semibold text-navy">Temporary password</p>
              <p className="mt-2 break-all rounded-lg border border-slate/10 bg-white px-4 py-3 font-mono text-sm font-semibold text-navy">
                {temporaryPassword}
              </p>
              <p className="mt-3 text-sm leading-5 text-muted-text">
                This password is shown only once. Share it securely with the employee and ask them to change it after their first login.
              </p>
            </div>
            <button type="button" onClick={onClose} className="btn btn-primary mt-5 w-full">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="grid gap-4 p-6 sm:grid-cols-2">
              {error && (
                <div className="sm:col-span-2 rounded-lg border border-error/20 bg-error/10 p-3 text-sm text-error" role="alert">
                  {error}
                </div>
              )}

              <label className="sm:col-span-2">
                <span className="form-label text-slate">Full Name</span>
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                  className="form-input text-navy bg-white border-slate/20 placeholder:text-muted-text/70"
                />
              </label>

              <label className="sm:col-span-2">
                <span className="form-label text-slate">Email</span>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  className="form-input text-navy bg-white border-slate/20 placeholder:text-muted-text/70"
                />
              </label>

              <label>
                <span className="form-label text-slate">Phone Number</span>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  autoComplete="tel"
                  className="form-input text-navy bg-white border-slate/20 placeholder:text-muted-text/70"
                />
              </label>

              <label>
                <span className="form-label text-slate">Department</span>
                <input
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  required
                  className="form-input text-navy bg-white border-slate/20 placeholder:text-muted-text/70"
                />
              </label>

              <label className="sm:col-span-2">
                <span className="form-label text-slate">Designation</span>
                <input
                  name="designation"
                  value={form.designation}
                  onChange={handleChange}
                  required
                  className="form-input text-navy bg-white border-slate/20 placeholder:text-muted-text/70"
                />
              </label>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate/10 px-6 py-4 sm:flex-row sm:justify-end">
              <button type="button" onClick={onClose} className="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={isSubmitting} className="btn btn-primary">
                {isSubmitting
                  ? employee
                    ? 'Saving...'
                    : 'Creating...'
                  : employee
                    ? 'Save Changes'
                    : 'Create Employee'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default EmployeeModal
