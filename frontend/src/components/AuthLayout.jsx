import HeroIllustration from './HeroIllustration';

const studentPoints = [
  'Learn and collaborate with your peers',
  'Share notes and study resources',
  'Get career and placement guidance',
];

// heading, tagline and points are optional so the teacher and admin login
// pages can describe their own side of the app.
export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
  heading,
  tagline = 'Join your campus community to learn, share and grow together.',
  points = studentPoints,
}) {
  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2 bg-white">
      {/* Left panel: sirf bade screen par dikhta hai */}
      <div className="hidden lg:flex flex-col justify-center px-14 py-8 bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white">
        <h1 className="text-3xl xl:text-4xl font-bold leading-tight">
          {heading || (
            <>
              Your campus,
              <br /> all in one place.
            </>
          )}
        </h1>
        <p className="mt-3 text-indigo-100 max-w-md">{tagline}</p>

        <ul className="mt-6 space-y-2.5">
          {points.map((p) => (
            <li key={p} className="flex items-center gap-3 text-indigo-50">
              <span className="h-6 w-6 rounded-full bg-white/20 flex items-center justify-center">
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 011.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
              {p}
            </li>
          ))}
        </ul>

        <div className="mt-6 w-full max-w-xs rounded-2xl bg-white p-3 shadow-2xl">
          <HeroIllustration />
        </div>
      </div>

      {/* Right panel: form */}
      <div className="flex items-center justify-center px-6 py-8 bg-slate-50">
        <div className="w-full max-w-md">
          <h2 className="text-3xl font-bold text-slate-900">{title}</h2>
          {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}

          <div className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-7">
            {children}
          </div>

          {footer && <div className="mt-5 text-center text-sm text-slate-600">{footer}</div>}
        </div>
      </div>
    </div>
  );
}