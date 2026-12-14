import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { getUser } from '../lib/auth';

const inputClass =
  'w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500';

function StatCard({ label, value, hint }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
      {hint && <p className="text-xs text-gray-500 mt-1">{hint}</p>}
    </div>
  );
}

const emptyForm = { name: '', email: '', password: '', role: 'teacher' };

// Admins create teacher (and other admin) accounts here. Students sign up
// themselves on the Register page.
function CreateStaffForm({ onCreated }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const res = await API.post('/admin/users', form);
      const loginPage = res.data.role === 'admin' ? '/admin/login' : '/teacher/login';
      setMessage(`Created a ${res.data.role} account for ${res.data.name} (${res.data.email}). They sign in at ${loginPage} with the password you set.`);
      setForm(emptyForm);
      onCreated();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create the account');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-800 mb-1">Add a teacher or admin</h2>
      <p className="text-sm text-gray-600 mb-4">Give them the email and password, and ask them to sign in on their own login page.</p>
      {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">{error}</p>}
      {message && <p className="bg-green-50 text-green-700 text-sm p-3 rounded-md mb-4">{message}</p>}
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <input className={inputClass} name="name" placeholder="Full name" value={form.name} onChange={handleChange} required />
        <input className={inputClass} name="email" type="email" placeholder="Email" autoComplete="off" value={form.email} onChange={handleChange} required />
        <input className={inputClass} name="password" type="password" placeholder="Password (at least 8 characters)" autoComplete="new-password" minLength={8} value={form.password} onChange={handleChange} required />
        <select className={inputClass} name="role" value={form.role} onChange={handleChange}>
          <option value="teacher">Teacher</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit" disabled={saving} className="sm:col-span-2 bg-gray-900 hover:bg-gray-800 text-white font-medium py-2.5 rounded-md transition disabled:opacity-60">
          {saving ? 'Creating…' : 'Create account'}
        </button>
      </form>
    </div>
  );
}

function AdminDashboard() {
  const user = getUser();
  const [stats, setStats] = useState(null);
  const [classes, setClasses] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [statsRes, classesRes] = await Promise.all([API.get('/admin/stats'), API.get('/classes')]);
      setStats(statsRes.data);
      setClasses(classesRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load the dashboard');
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Admin dashboard</h1>
          <p className="text-gray-600">Welcome, {user?.name}. Manage people, classes and content across the campus.</p>
        </div>
        <Link to="/admin/users" className="bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-md text-sm font-medium transition">
          Manage users and roles
        </Link>
      </div>

      {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md">{error}</p>}

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <StatCard label="Students" value={stats.users.student} />
          <StatCard label="Teachers" value={stats.users.teacher} />
          <StatCard label="Admins" value={stats.users.admin} />
          <StatCard label="Classes" value={stats.classes} />
          <StatCard label="Attendance sessions" value={stats.sessions} hint={`${stats.sessionsThisWeek} this week · ${stats.openSessions} still open`} />
          <StatCard label="Face profiles" value={stats.faceProfiles} hint="students enrolled for camera attendance" />
        </div>
      )}

      <CreateStaffForm onCreated={load} />

      <section>
        <h2 className="text-xl font-bold text-gray-800 mb-4">All classes</h2>
        {classes.length === 0 ? (
          <p className="text-gray-500">No classes yet. Teachers create them from their dashboard.</p>
        ) : (
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm divide-y divide-gray-100">
            {classes.map((c) => (
              <div key={c.id} className="flex flex-wrap justify-between items-center gap-3 px-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-gray-800 truncate">{c.name}{c.subject ? ` · ${c.subject}` : ''}</p>
                  <p className="text-gray-500">
                    {c.teacher?.name || 'Unknown teacher'} · {c.studentCount} student{c.studentCount === 1 ? '' : 's'}
                  </p>
                </div>
                <div className="flex gap-4">
                  <Link to={`/teacher/classes/${c.id}`} className="text-blue-600 hover:underline">Students</Link>
                  <Link to={`/classes/${c.id}/report`} className="text-blue-600 hover:underline">Report</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {stats && stats.recentUsers.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-gray-800 mb-4">Newest accounts</h2>
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm divide-y divide-gray-100">
            {stats.recentUsers.map((u) => (
              <div key={u.id} className="flex justify-between items-center gap-3 px-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-gray-800 truncate">{u.name}</p>
                  <p className="text-gray-500 truncate">{u.email}</p>
                </div>
                <span className="text-xs uppercase font-semibold text-gray-600">{u.role}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm text-sm text-gray-600">
        <p className="font-semibold text-gray-800 mb-1">Content moderation</p>
        <p>
          As an admin you can delete any post. Open <Link to="/doubts" className="text-blue-600 hover:underline">Doubts</Link>,{' '}
          <Link to="/notes" className="text-blue-600 hover:underline">Notes</Link> or{' '}
          <Link to="/placements" className="text-blue-600 hover:underline">Placements</Link> and use Delete on the item.
        </p>
      </section>
    </div>
  );
}

export default AdminDashboard;
