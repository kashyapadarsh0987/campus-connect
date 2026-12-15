import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

const inputClass =
  'w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500';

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
  // Students only: teachers manage their classes on the teacher dashboard.
  const [classes, setClasses] = useState([]);
  const [error, setError] = useState('');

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
      <StudentClasses classes={classes} onChange={fetchClasses} />
    </div>
  );
}

export default Classes;
