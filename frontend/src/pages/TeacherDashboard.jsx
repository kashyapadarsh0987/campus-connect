import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { getUser } from '../lib/auth';
import { PageHeader, ErrorBox, EmptyState } from '../components/ui';

const inputClass =
  'w-full px-4 py-2.5 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500';

const shortDate = (d) =>
  new Date(d).toLocaleString(undefined, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

function CreateClassForm({ onCreated }) {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [error, setError] = useState('');

  const createClass = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post('/classes', { name, subject });
      setName('');
      setSubject('');
      onCreated();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create the class');
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-800 mb-4">Create a class</h2>
      {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">{error}</p>}
      <form onSubmit={createClass} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input className={inputClass} placeholder="Class name, e.g. CSE 3rd year A" value={name} onChange={(e) => setName(e.target.value)} required />
        <input className={inputClass} placeholder="Subject (optional)" value={subject} onChange={(e) => setSubject(e.target.value)} />
        <button type="submit" className="bg-teal-600 hover:bg-teal-700 text-white font-medium px-5 py-2.5 rounded-md transition">
          Create
        </button>
      </form>
      <p className="text-xs text-slate-500 mt-3">Each class gets a join code. Share it with your students so they can join.</p>
    </div>
  );
}

function ClassCard({ c }) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(c.joinCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked; the code is on screen anyway.
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">{c.name}</h3>
          {c.subject && <p className="text-sm text-slate-600">{c.subject}</p>}
          <p className="text-sm text-slate-500 mt-1">
            Join code{' '}
            <span className="font-mono font-semibold text-slate-800">{c.joinCode}</span>{' '}
            <button onClick={copyCode} className="text-xs text-teal-700 hover:underline">
              {copied ? 'Copied' : 'Copy'}
            </button>
          </p>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <Link to={`/classes/${c.id}/attendance`} className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-md text-sm font-medium transition">
            {c.openSessionId ? 'Continue attendance' : 'Take attendance'}
          </Link>
          <Link to={`/teacher/classes/${c.id}`} className="border border-slate-300 hover:border-teal-600 text-slate-700 px-4 py-2 rounded-md text-sm font-medium transition">
            Students
          </Link>
          <Link to={`/classes/${c.id}/report`} className="border border-slate-300 hover:border-teal-600 text-slate-700 px-4 py-2 rounded-md text-sm font-medium transition">
            Report
          </Link>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-sm">
        <div>
          <p className="text-slate-500">Students</p>
          <p className="font-semibold text-slate-800">{c.studentCount}</p>
        </div>
        <div>
          <p className="text-slate-500">Face enrolled</p>
          <p className="font-semibold text-slate-800">{c.faceEnrolledCount} of {c.studentCount}</p>
        </div>
        <div>
          <p className="text-slate-500">Sessions</p>
          <p className="font-semibold text-slate-800">{c.sessionCount}</p>
        </div>
        <div>
          <p className="text-slate-500">Average attendance</p>
          <p className="font-semibold text-slate-800">{c.averageAttendance === null ? '–' : `${c.averageAttendance}%`}</p>
        </div>
      </div>
      {c.lastSessionAt && (
        <p className="text-xs text-slate-500 mt-3">Last session {shortDate(c.lastSessionAt)}</p>
      )}
    </div>
  );
}

function TeacherDashboard() {
  const user = getUser();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await API.get('/classes/dashboard');
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your dashboard');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openClasses = data ? data.classes.filter((c) => c.openSessionId) : [];

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title="Teacher dashboard"
        subtitle={`Welcome, ${user?.name || 'teacher'}. Your classes, attendance and reports are all here.`}
        stats={
          data
            ? [
                { label: 'Classes', value: data.totals.classes },
                { label: 'Students', value: data.totals.students },
                { label: 'Face enrolled', value: `${data.totals.faceEnrolled}/${data.totals.students}` },
                { label: 'Sessions this week', value: data.totals.sessionsThisWeek },
              ]
            : []
        }
      />
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      {error && <ErrorBox message={error} onRetry={load} />}

      {openClasses.map((c) => (
        <div key={c.id} className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 flex flex-wrap justify-between items-center gap-3">
          <p className="text-sm">Attendance for <span className="font-semibold">{c.name}</span> is still open.</p>
          <Link to={`/classes/${c.id}/attendance`} className="text-sm font-medium underline">Continue or finish it</Link>
        </div>
      ))}

      <CreateClassForm onCreated={load} />

      <section>
        <h2 className="text-xl font-bold text-slate-800 mb-4">Your classes</h2>
        {data && data.classes.length === 0 && <EmptyState title="No classes yet" text="Create your first class above and share its join code with students." />}
        <div className="space-y-4">
          {data?.classes.map((c) => <ClassCard key={c.id} c={c} />)}
        </div>
      </section>

      {data && data.recentSessions.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-4">Recent attendance</h2>
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-100">
            {data.recentSessions.map((s) => (
              <div key={s.id} className="flex flex-wrap justify-between items-center gap-3 px-4 py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-800">{s.className}</p>
                  <p className="text-slate-500">{shortDate(s.startedAt)}{s.status === 'open' ? ' · still open' : ''}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-slate-700">{s.presentCount} of {s.classSize} present</span>
                  <Link
                    to={s.status === 'open' ? `/classes/${s.classId}/attendance` : `/classes/${s.classId}/report`}
                    className="text-teal-700 hover:underline"
                  >
                    {s.status === 'open' ? 'Open' : 'Report'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="grid sm:grid-cols-2 gap-4">
        <Link to="/notes" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-teal-600 transition">
          <p className="font-semibold text-slate-800">Share notes</p>
          <p className="text-sm text-slate-600">Upload study material for your students.</p>
        </Link>
        <Link to="/doubts" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-teal-600 transition">
          <p className="font-semibold text-slate-800">Answer doubts</p>
          <p className="text-sm text-slate-600">See what students are asking and reply.</p>
        </Link>
      </section>
      </div>
    </div>
  );
}

export default TeacherDashboard;
