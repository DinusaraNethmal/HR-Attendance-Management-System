import useAuth from '../context/useAuth'

function PlaceholderDashboard({ title }) {
  const { user, logout } = useAuth()

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="page-title">{title}</h1>
        <p className="page-description">
          Signed in as {user?.fullName} ({user?.role})
        </p>
        <button type="button" onClick={logout} className="btn btn-secondary mt-6">
          Sign out
        </button>
      </div>
    </main>
  )
}

export default PlaceholderDashboard
