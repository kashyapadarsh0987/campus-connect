import { Link } from 'react-router-dom';
import HeroIllustration from '../components/HeroIllustration';
import { DoubtsArt, NotesArt, PlacementsArt } from '../components/FeatureArt';

const features = [
  {
    title: 'Learn together',
    text: 'Ask questions, share answers and learn from seniors and classmates. A community where every student can both learn and teach.',
    bullets: ['Peer-to-peer discussions', 'Answers from your campus community', 'Smart subject tagging with AI'],
    Art: DoubtsArt,
    link: '/doubts',
  },
  {
    title: 'Share resources',
    text: 'Upload, browse and download study notes and PDFs. Everything your batch needs, organised in one place instead of scattered group chats.',
    bullets: ['Upload PDFs and notes', 'Open and download anytime', 'Built by students, for students'],
    Art: NotesArt,
    link: '/notes',
  },
  {
    title: 'Grow your career',
    text: 'Read placement experiences and opportunities shared by seniors who have already been through the process.',
    bullets: ['Real interview experiences', 'Opportunities shared by seniors', 'Prepare with confidence'],
    Art: PlacementsArt,
    link: '/placements',
  },
];

const steps = [
  { n: '1', title: 'Create an account', text: 'Sign up in a few seconds with your email.' },
  { n: '2', title: 'Explore and contribute', text: 'Join discussions, share notes or explore opportunities.' },
  { n: '3', title: 'Grow together', text: 'Help others, learn from them and build your campus network.' },
];

// Naya feature banao to yahan naam add kar do
const upcoming = ['Study groups', 'Events and clubs', 'Mentorship', 'Project collaboration'];

function Check() {
  return (
    <svg className="h-5 w-5 text-indigo-600 shrink-0" viewBox="0 0 20 20" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 011.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export default function Landing({ loggedIn }) {
  return (
    <div className="bg-slate-50">
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <div className="text-center lg:text-left">
          <span className="inline-block rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium px-4 py-1 mb-6">
            Student collaboration platform
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-tight">
            Your campus,
            <br className="hidden sm:block" /> all in one place.
          </h1>
          <p className="mt-6 text-lg text-slate-600 max-w-xl mx-auto lg:mx-0">
            Campus Connect is where students learn, share and grow together,
            from study resources and discussions to career guidance.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            {loggedIn ? (
              <>
                <Link
                  to="/doubts"
                  className="px-7 py-3 rounded-lg bg-indigo-600 text-white font-semibold shadow-sm hover:bg-indigo-700 transition"
                >
                  Explore Community
                </Link>
                <Link
                  to="/notes"
                  className="px-7 py-3 rounded-lg bg-white text-slate-800 font-semibold border border-slate-300 hover:bg-slate-100 transition"
                >
                  Browse Notes
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="px-7 py-3 rounded-lg bg-indigo-600 text-white font-semibold shadow-sm hover:bg-indigo-700 transition"
                >
                  Create free account
                </Link>
                <Link
                  to="/login"
                  className="px-7 py-3 rounded-lg bg-white text-slate-800 font-semibold border border-slate-300 hover:bg-slate-100 transition"
                >
                  Login
                </Link>
              </>
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 justify-center lg:justify-start text-sm text-slate-600">
            <span className="flex items-center gap-2"><Check /> Free to join</span>
            <span className="flex items-center gap-2"><Check /> Study resources</span>
            <span className="flex items-center gap-2"><Check /> Career guidance</span>
          </div>
        </div>

        <div className="max-w-md w-full mx-auto lg:max-w-none">
          <HeroIllustration />
        </div>
      </section>

      {/* Features */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-20 space-y-24">
          <div className="text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
              Everything a student needs
            </h2>
            <p className="mt-4 text-slate-600 max-w-2xl mx-auto">
              Learn, collaborate and prepare for your future, all on one platform.
            </p>
          </div>

          {features.map((f, i) => (
            <div
              key={f.title}
              className={`flex flex-col lg:flex-row items-center gap-12 ${
                i % 2 === 1 ? 'lg:flex-row-reverse' : ''
              }`}
            >
              <div className="w-full max-w-md lg:max-w-none lg:w-1/2">
                <f.Art />
              </div>
              <div className="lg:w-1/2">
                <h3 className="text-2xl sm:text-3xl font-bold text-slate-900">{f.title}</h3>
                <p className="mt-4 text-slate-600 leading-relaxed">{f.text}</p>
                <ul className="mt-6 space-y-3">
                  {f.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-3 text-slate-700">
                      <Check /> {b}
                    </li>
                  ))}
                </ul>
                <Link
                  to={loggedIn ? f.link : '/register'}
                  className="inline-block mt-8 px-6 py-3 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
                >
                  {loggedIn ? 'Open now' : 'Join free'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 text-center">How it works</h2>
        <div className="mt-12 grid gap-8 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="bg-white rounded-xl border border-slate-200 p-6 text-center shadow-sm">
              <div className="mx-auto h-11 w-11 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center">
                {s.n}
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">{s.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What's next */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-10 text-center shadow-sm">
          <span className="inline-block rounded-full bg-amber-50 text-amber-700 text-xs font-semibold px-3 py-1">
            What's next
          </span>
          <h2 className="mt-4 text-2xl sm:text-3xl font-bold text-slate-900">
            We're just getting started
          </h2>
          <p className="mt-3 text-slate-600 max-w-xl mx-auto">
            Campus Connect is growing with its students. More ways to collaborate are on the way.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {upcoming.map((u) => (
              <span
                key={u}
                className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-sm font-medium"
              >
                {u}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!loggedIn && (
        <section className="max-w-5xl mx-auto px-6 pb-20">
          <div className="rounded-2xl bg-indigo-600 px-8 py-14 text-center">
            <h2 className="text-3xl font-bold text-white">Ready to join your campus community?</h2>
            <p className="mt-3 text-indigo-100">
              Create your free account and start connecting with students today.
            </p>
            <Link
              to="/register"
              className="inline-block mt-8 px-8 py-3 rounded-lg bg-white text-indigo-700 font-semibold hover:bg-indigo-50 transition"
            >
              Get Started
            </Link>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <span>© {new Date().getFullYear()} Campus Connect. Built by students, for students.</span>
          {!loggedIn && (
            <div className="flex gap-6">
              <Link to="/login" className="hover:text-indigo-600">Login</Link>
              <Link to="/register" className="hover:text-indigo-600">Register</Link>
              <Link to="/teacher/login" className="hover:text-indigo-600">Teacher login</Link>
              <Link to="/admin/login" className="hover:text-indigo-600">Admin login</Link>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}