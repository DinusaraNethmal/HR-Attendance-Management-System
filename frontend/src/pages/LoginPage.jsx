import BrandPanel from '../components/auth/BrandPanel'
import LoginForm from '../components/auth/LoginForm'
import attendanceLoginBackground from '../assets/attendance-login-background.jpg'

function LoginPage({ onLogin }) {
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
          <LoginForm onLogin={onLogin} />
        </div>
      </section>
    </main>
  )
}

export default LoginPage
