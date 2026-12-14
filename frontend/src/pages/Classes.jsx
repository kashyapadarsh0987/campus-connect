import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

const inputClass =
  'w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500';

function TeacherClasses({ classes, onChange }) {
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
      onChange();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create the class');
    }
  };

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Create a class</h2>
        {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">{error}</p>}
        <form onSubmit={createClass} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input className={inputClass} placeholder="Class name, e.g. CSE 3rd year A" value={name} onChange={(e) => setName(e.target.value)} required />
          <input className={inputClass} placeholder="Subject (optional)" value={subject} onChange={(e) => setSubject(e.target.value)} />
          <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-5 py-2.5 rounded-md transition">
            Create
          </button>
        </form>
      </div>

      <h2 className="text-xl font-bold text-gray-800 mb-4">Your classes</h2>
      {classes.length === 0 ? (
        <p className="text-gray-500">No classes yet.</p>
      ) : (
        <div className="space-y-4">
          {classes.map((c) => (
            <div key={c.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{c.name}</h3>
                  {c.subject && <p className="text-sm text-gray-600">{c.subject}</p>}
                  <p className="text-sm text-gray-500 mt-1">
                    {c.studentCount} student{c.studentCount === 1 ? '' : 's'} · Join code{' '}
                    <span className="font-mono font-semibold text-gray-800">{c.joinCode}</span>
                  </p>
                </div>
                <div className="flex flex-wrap items-start gap-2">
                  <Link to={`/classes/${c.id}/attendance`} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium transition">
                    Take attendance
                  </Link>
                  <Link to={`/classes/${c.id}/report`} className="border border-gray-300 hover:border-blue-500 text-gray-700 px-4 py-2 rounded-md text-sm font-medium transition">
                    Report
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function StudentClasses({ classes, onChange }) {
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const join = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await API.post('/classes/join', { joinCode });
      setMessage(res.data.message);
      setJoinCode('');
      onChange();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not join the class');
    }
  };

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Join a class</h2>
        {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">{error}</p>}
        {message && <p className="bg-green-50 text-green-700 text-sm p-3 rounded-md mb-4">{message}</p>}
        <form onSubmit={join} className="flex gap-3">
          <input className={`${inputClass} font-mono uppercase`} placeholder="Join code from your teacher" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} required />
          <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-5 py-2.5 rounded-md transition">
            Join
          </button>
        </form>
        <p className="text-sm text-gray-600 mt-4">
          To be marked present by camera, <Link to="/face-enroll" className="text-blue-500 hover:underline">enroll your face</Link>.
        </p>
      </div>

      <h2 className="text-xl font-bold text-gray-800 mb-4">My classes</h2>
      {classes.length === 0 ? (
        <p className="text-gray-500">You have not joined any classes yet.</p>
      ) : (
        <div className="space-y-4">
          {classes.map((c) => (
            <div key={c.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">{c.name}</h3>
                <p className="text-sm text-gray-600">
                  {c.subject ? `${c.subject} · ` : ''}{c.teacher?.name}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-800">
                  {c.myAttendance.percentage === null ? '–' : `${c.myAttendance.percentage}%`}
                </p>
                <p className="text-xs text-gray-500">
                  {c.myAttendance.present} of {c.myAttendance.total} classes
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function Classes() {
  const currentUser = JSON.parse(localStorage.getItem('user') || 'null');
  const [classes, setClasses] = useState([]);
  const [error, setError] = useState('');
  const isTeacher = currentUser?.role === 'teacher' || currentUser?.role === 'admin';

  const fetchClasses = async () => {
    try {
      const res = await API.get('/classes');
      setClasses(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load classes');
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">{error}</p>}
      {isTeacher ? (
        <TeacherClasses classes={classes} onChange={fetchClasses} />
      ) : (
        <StudentClasses classes={classes} onChange={fetchClasses} />
      )}
    </div>
  );
}

export default Classes;
