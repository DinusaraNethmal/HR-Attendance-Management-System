import lesstaxiLogo from '../../assets/lesstaxi-logo.png'

function BrandPanel() {
  return (
    <section className="relative z-10 flex min-h-[420px] overflow-hidden px-6 py-10 text-white sm:px-10 lg:min-h-screen lg:px-14 lg:py-16">
      <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-black/10 blur-3xl" />
      <div className="absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-black/15 blur-3xl" />
      <div className="absolute right-10 top-10 h-32 w-32 rounded-full border border-white/10" />
      <div className="absolute right-20 top-20 h-16 w-16 rounded-full border border-white/10" />

      <div className="relative z-10 flex w-full max-w-xl flex-col justify-between">
        <div>
          <div className="inline-flex items-center gap-3">
            <img
              src={lesstaxiLogo}
              alt="LessTaxi logo"
              className="h-14 w-14 rounded-xl object-contain"
            />
            <span>
              <span className="block text-lg font-semibold tracking-tight">LessTaxi</span>
              <span className="block text-xs text-white/60">HR &amp; Attendance</span>
            </span>
          </div>

          <div className="mt-12 lg:mt-16">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-accent">
              People. Time. Progress.
            </p>
            <h2 className="mt-4 max-w-lg font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              A better way to manage your people.
            </h2>
            <p className="mt-5 max-w-md text-base leading-7 text-white/70">
              Keep employee records organized and attendance clear, accurate and easy to manage.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-white/15 bg-black/20 p-5 backdrop-blur-md lg:mt-16">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-white/60">Today&apos;s overview</p>
              <p className="mt-1 text-lg font-semibold">Attendance at a glance</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/25 text-teal-accent">
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              ['Team', 'Organized'],
              ['Time', 'Tracked'],
              ['Reports', 'Clear'],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-white/10 bg-black/20 px-3 py-3">
                <p className="text-xs text-white/60">{label}</p>
                <p className="mt-1 text-sm font-semibold">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-8 text-xs text-white/50">LessTaxi HR &amp; Attendance Management</p>
      </div>
    </section>
  )
}

export default BrandPanel
