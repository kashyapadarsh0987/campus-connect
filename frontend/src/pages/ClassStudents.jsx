import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import API from '../api/axios';
import { getUser, homeFor } from '../lib/auth';

// The students in one class: who has enrolled their face, and a way for the
// teacher to remove a student who joined by mistake.
function ClassStudents() {
  const { id: classId } = useParams();
  const user = getUser();
  const [classroom, setClassroom] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    try {
      const res = await API.get(`/classes/${classId}`);
      setClassroom(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load the class');
    }
  };

  useEffect(() => {
    load();
  }, [classId]);

  const removeStudent = async (student) => {
    if (!window.confirm(`Remove ${student.name} from this class? They will no longer appear in this class's attendance report.`)) return;
    setError('');
    setMessage('');
    try {
      await API.delete(`/classes/${classId}/students/${student.id}`);
      setMessage(`${student.name} was removed from the class.`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove the student');
    }
  };

  const students = classroom ? [...classroom.students].sort((a, b) => a.name.localeCompare(b.name)) : [];
  const enrolled = students.filter((s) => s.faceEnrolled).length;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to={homeFor(user?.role)} className="text-sm text-indigo-600 hover:underline">← Dashboard</Link>
      <div className="flex flex-wrap justify-between items-center gap-4 mt-1 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{classroom?.name || 'Students'}</h1>
          {classroom && (
            <p className="text-sm text-slate-600">
              {students.length} student{students.length === 1 ? '' : 's'} · {enrolled} face enrolled · Join code{' '}
              <span className="font-mono font-semibold text-slate-800">{classroom.joinCode}</span>
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Link to={`/classes/${classId}/attendance`} className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-md text-sm font-medium transition">
            Take attendance
          </Link>
          <Link to={`/classes/${classId}/report`} className="border border-slate-300 hover:border-teal-600 text-slate-700 px-4 py-2 rounded-md text-sm font-medium transition">
            Report
          </Link>
        </div>
      </div>

      {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">{error}</p>}
      {message && <p className="bg-green-50 text-green-700 text-sm p-3 rounded-md mb-4">{message}</p>}

      {classroom && students.length === 0 && (
        <p className="text-slate-500">No students yet. Share the join code so they can join from their Classes page.</p>
      )}

      {students.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-100">
          {students.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="font-medium text-slate-800 truncate">{s.name}</p>
                <p className="text-xs text-slate-500 truncate">{s.email}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${s.faceEnrolled ? 'bg-teal-100 text-teal-800' : 'bg-slate-100 text-slate-600'}`}>
                  {s.faceEnrolled ? 'Face enrolled' : 'Not enrolled'}
                </span>
                <button onClick={() => removeStudent(s)} className="text-xs text-red-500 hover:text-red-700">
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {students.some((s) => !s.faceEnrolled) && (
        <p className="text-xs text-slate-500 mt-3">
          Students who are not enrolled can still be ticked by hand when you take attendance.
        </p>
      )}
    </div>
  );
}

export default ClassStudents;
