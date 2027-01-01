import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { changePassword } from '../services/authService'
import useAuth from '../context/useAuth'
import BrandPanel from '../components/auth/BrandPanel'
import FormField from '../components/ui/FormField'
import attendanceLoginBackground from '../assets/attendance-login-background.jpg'

function EyeIcon({ hidden }) {
  return hidden ? (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
      <path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M9.2 5.4A10.8 10.8 0 0 1 12 5c5.5 0 9 7 9 7a16.2 16.2 0 0 1-2.1 2.9M6.2 6.2C4.1 7.7 3 12 3 12s3.5 7 9 7c1.4 0 2.7-.4 3.8-1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
      <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function ChangePasswordPage() {
  const navigate = useNavigate()
  const { token, user, updateUser, logout } = useAuth()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const togglePassword = (field) => {
    setShowPasswords((current) => ({
      ...current,
      [field]: !current[field],
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!currentPassword) {
      setError('Current password is required.')
      return
    }

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.')
      return
    }

    if (newPassword === currentPassword) {
      setError('New password must be different from the current password.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.')
      return
    }

    setIsLoading(true)

    try {
      await changePassword({
        token,
        currentPassword,
        newPassword,
      })
      updateUser({ mustChangePassword: false })
      setSuccess('Password changed successfully.')

      window.setTimeout(() => {
        navigate(
          user?.role === 'admin'
            ? '/admin/dashboard'
            : '/employee/dashboard',
          { replace: true },
        )
      }, 900)
    } catch (requestError) {
      setError(requestError.message || 'Unable to change password.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-navy lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(520px,0.95fr)]">
      <img
        src={attendanceLoginBackground}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-black/35" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />

      <BrandPanel />

      <section className="relative z-10 flex min-h-[620px] items-center justify-center px-5 py-12 sm:px-10 lg:min-h-screen lg:px-14">
        <div className="absolute right-12 top-12 h-40 w-40 rounded-full bg-teal-accent/10 blur-3xl" />
        <div className="absolute bottom-10 left-10 h-48 w-48 rounded-full bg-primary-teal/10 blur-3xl" />

        <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-slate/80 p-6 text-white shadow-2xl shadow-black/30 backdrop-blur-md sm:p-9">
          <section aria-labelledby="change-password-heading">
            <div className="mb-7">
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-teal-accent">
                Account security
              </p>
              <h1 id="change-password-heading" className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Create a new password
              </h1>
              <p className="mt-3 text-sm leading-6 text-white/65">
                Replace the temporary password before accessing your account.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-lg border border-error/30 bg-error/15 px-4 py-3 text-sm text-red-200" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-5 rounded-lg border border-success/30 bg-success/15 px-4 py-3 text-sm text-green-200" role="status">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="space-y-5">
                <FormField
                  id="current-password"
                  label="Current password"
                  type={showPasswords.current ? 'text' : 'password'}
                  value={currentPassword}
                  autoComplete="current-password"
                  placeholder="Enter temporary password"
                  icon={<LockIcon />}
                  rightAction={
                    <button
                      type="button"
                      onClick={() => togglePassword('current')}
                      className="rounded p-1 text-white/60 transition hover:text-white"
                      aria-label={showPasswords.current ? 'Hide current password' : 'Show current password'}
                    >
                      <EyeIcon hidden={showPasswords.current} />
                    </button>
                  }
                  onChange={(event) => setCurrentPassword(event.target.value)}
                />

                <FormField
                  id="new-password"
                  label="New password"
                  type={showPasswords.new ? 'text' : 'password'}
                  value={newPassword}
                  autoComplete="new-password"
                  placeholder="Enter a new password"
                  icon={<LockIcon />}
                  rightAction={
                    <button
                      type="button"
                      onClick={() => togglePassword('new')}
                      className="rounded p-1 text-white/60 transition hover:text-white"
                      aria-label={showPasswords.new ? 'Hide new password' : 'Show new password'}
                    >
                      <EyeIcon hidden={showPasswords.new} />
                    </button>
                  }
                  onChange={(event) => setNewPassword(event.target.value)}
                />

                <FormField
                  id="confirm-password"
                  label="Confirm new password"
                  type={showPasswords.confirm ? 'text' : 'password'}
                  value={confirmPassword}
                  autoComplete="new-password"
                  placeholder="Re-enter your new password"
                  icon={<LockIcon />}
                  rightAction={
                    <button
                      type="button"
                      onClick={() => togglePassword('confirm')}
                      className="rounded p-1 text-white/60 transition hover:text-white"
                      aria-label={showPasswords.confirm ? 'Hide confirmation password' : 'Show confirmation password'}
                    >
                      <EyeIcon hidden={showPasswords.confirm} />
                    </button>
                  }
                  onChange={(event) => setConfirmPassword(event.target.value)}
                />

                <div className="rounded-lg border border-white/10 bg-black/20 p-3 text-xs leading-5 text-white/65">
                  <p className="font-medium text-white/85">Password requirements</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4">
                    <li>At least 8 characters</li>
                    <li>Different from the current temporary password</li>
                  </ul>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || Boolean(success)}
                  className="btn btn-primary w-full py-3 shadow-lg shadow-primary-teal/20"
                >
                  {isLoading && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
                  )}
                  {isLoading ? 'Updating password...' : 'Change password'}
                </button>

                <button
                  type="button"
                  onClick={logout}
                  className="btn btn-secondary w-full border-white/20 bg-black/20 text-white hover:bg-black/30"
                >
                  Sign out
                </button>
              </div>
            </form>
          </section>
        </div>
      </section>
    </main>
  )
}

export default ChangePasswordPage
