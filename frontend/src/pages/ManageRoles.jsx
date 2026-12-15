import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

const ROLES = ['student', 'teacher', 'admin'];

function ManageRoles() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchUsers = async (query = '') => {
    try {
      const res = await API.get('/admin/users', { params: { search: query } });
      setUsers(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load users');
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const changeRole = async (user, role) => {
    setError('');
    setMessage('');
    try {
      const res = await API.patch(`/admin/users/${user.id}/role`, { role });
      setUsers((prev) => prev.map((u) => (u.id === user.id ? res.data : u)));
      setMessage(`${res.data.name} is now a ${res.data.role}. From now on they sign in on the ${res.data.role} login page.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not change the role');
    }
  };

  const removeFaceData = async (user) => {
    if (!window.confirm(`Delete ${user.name}'s face data?`)) return;
    try {
      const res = await API.delete(`/face/${user.id}`);
      setMessage(res.data.deleted ? `Deleted ${user.name}'s face data.` : `${user.name} had no face data.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete face data');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link to="/admin" className="text-sm text-blue-500 hover:underline">← Dashboard</Link>
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Manage users</h1>
      <p className="text-sm text-gray-600 mb-6">
        Changing someone's role also changes which login page they use: students on Login, teachers on Teacher login, admins on Admin login.
        To add a new teacher or admin, use the form on the <Link to="/admin" className="text-blue-500 hover:underline">dashboard</Link>.
      </p>
      {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">{error}</p>}
      {message && <p className="bg-green-50 text-green-700 text-sm p-3 rounded-md mb-4">{message}</p>}

      <form
        onSubmit={(e) => { e.preventDefault(); fetchUsers(search); }}
        className="flex gap-3 mb-6"
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email"
          className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-5 py-2.5 rounded-md transition">
          Search
        </button>
      </form>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm divide-y divide-gray-100">
        {users.map((u) => (
          <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="font-medium text-gray-800 truncate">{u.name}</p>
              <p className="text-xs text-gray-500 truncate">{u.email}</p>
            </div>
            <div className="flex items-center gap-3">
              {u.role === 'student' && (
                <button onClick={() => removeFaceData(u)} className="text-xs text-red-500 hover:text-red-700">
                  Delete face data
                </button>
              )}
              <select
                value={u.role}
                onChange={(e) => changeRole(u, e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-1.5 text-sm"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
        ))}
        {users.length === 0 && <p className="px-4 py-3 text-gray-500 text-sm">No users found.</p>}
      </div>
    </div>
  );
}

export default ManageRoles;
