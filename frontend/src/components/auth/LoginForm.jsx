import { useState } from 'react'
import FormField from '../ui/FormField'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
      <path d="M4 6.5h16v11H4v-11Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="m5 7 7 5 7-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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

function LoginForm({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [backendError, setBackendError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    const nextErrors = {}
    if (!email.trim()) {
      nextErrors.email = 'Email is required.'
    } else if (!emailPattern.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    }

    setErrors(nextErrors)
    setBackendError('')

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setIsLoading(true)

    try {
      if (!onLogin) {
        setBackendError('The login API is not connected yet.')
        return
      }

      await onLogin({
        email: email.trim(),
        password,
        rememberMe,
      })
    } catch (error) {
      setBackendError(error.message || 'Unable to sign in. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="w-full max-w-md" aria-labelledby="login-heading">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-teal-accent">
          Welcome back
        </p>
        <h1 id="login-heading" className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Sign in to LessTaxi
        </h1>
        <p className="mt-3 text-sm leading-6 text-white/65">
          Manage employee records and attendance from one secure workspace.
        </p>
      </div>

      {backendError && (
        <div className="mb-5 rounded-lg border border-error/30 bg-error/15 px-4 py-3 text-sm text-red-200" role="alert">
          {backendError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-5">
          <FormField
            id="email"
            label="Email address"
            type="email"
            name="email"
            value={email}
            autoComplete="email"
            placeholder="you@lesstaxi.com"
            icon={<MailIcon />}
            error={errors.email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <FormField
            id="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={password}
            autoComplete="current-password"
            placeholder="Enter your password"
            icon={<LockIcon />}
            error={errors.password}
            rightAction={
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="rounded p-1 text-muted-text transition hover:text-navy"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <EyeIcon hidden={showPassword} />
              </button>
            }
            onChange={(event) => setPassword(event.target.value)}
          />

          <label className="flex w-fit items-center gap-2.5 text-sm text-white/80">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="h-4 w-4 rounded border-slate/30 accent-primary-teal"
            />
            Remember me
          </label>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary w-full py-3 shadow-lg shadow-primary-teal/20 hover:-translate-y-0.5"
          >
            {isLoading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
            )}
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </div>
      </form>

      <p className="mt-7 text-center text-xs leading-5 text-white/55">
        Authorized personnel only. Your activity may be recorded for security.
      </p>
    </section>
  )
}

export default LoginForm
