import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import API from '../api/axios';
import { getUser, homeFor } from '../lib/auth';

const shortDate = (d) =>
  new Date(d).toLocaleString(undefined, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

function AttendanceReport() {
  const { id: classId } = useParams();
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    API.get(`/classes/${classId}/report`)
      .then((res) => setReport(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load the report'));
  }, [classId]);

  const downloadCsv = async () => {
    setDownloading(true);
    try {
      const res = await API.get(`/classes/${classId}/report.csv`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `attendance-${(report?.class.name || 'class').replace(/[^a-z0-9]+/gi, '-')}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setError('Could not download the report');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Link to={homeFor(getUser()?.role)} className="text-sm text-blue-500 hover:underline">← Dashboard</Link>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{report?.class.name || 'Attendance report'}</h1>
          {report && (
            <p className="text-sm text-gray-600">
              {report.sessions.length} session{report.sessions.length === 1 ? '' : 's'} · {report.rows.length} students
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Link
            to={`/classes/${classId}/attendance`}
            className="border border-gray-300 hover:border-blue-500 text-gray-700 px-4 py-2 rounded-md text-sm font-medium transition"
          >
            Take attendance
          </Link>
          <button
            onClick={downloadCsv}
            disabled={!report || downloading}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white px-4 py-2 rounded-md text-sm font-medium transition"
          >
            {downloading ? 'Preparing...' : 'Download CSV'}
          </button>
        </div>
      </div>

      {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">{error}</p>}

      {report && report.rows.length === 0 && <p className="text-gray-500">No students in this class yet.</p>}

      {report && report.rows.length > 0 && (
        <div className="overflow-x-auto bg-white border border-gray-200 rounded-xl shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="text-left font-semibold px-4 py-3 sticky left-0 bg-gray-50">Student</th>
                <th className="text-right font-semibold px-4 py-3">Attendance</th>
                {report.sessions.map((s) => (
                  <th key={s.id} className="font-medium px-3 py-3 whitespace-nowrap text-xs">
                    {shortDate(s.startedAt)}
                    {s.status === 'open' && <span className="block text-amber-600">open</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {report.rows.map((row) => (
                <tr key={row.studentId}>
                  <td className="px-4 py-2 sticky left-0 bg-white">
                    <p className="text-gray-800 font-medium">{row.name}</p>
                    <p className="text-xs text-gray-500">{row.email}</p>
                  </td>
                  <td className={`px-4 py-2 text-right font-semibold ${row.percentage !== null && row.percentage < 75 ? 'text-red-600' : 'text-gray-800'}`}>
                    {row.percentage === null ? '–' : `${row.percentage}%`}
                    <span className="block text-xs font-normal text-gray-500">{row.present}/{row.total}</span>
                  </td>
                  {row.marks.map((m, i) => (
                    <td key={report.sessions[i].id} className="px-3 py-2 text-center">
                      {m.present ? (
                        <span title={m.method === 'face' ? 'Face' : 'By hand'} className="text-green-700 font-semibold">P</span>
                      ) : (
                        <span className="text-red-500">A</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {report && report.rows.length > 0 && (
        <p className="text-xs text-gray-500 mt-3">Attendance below 75% is shown in red.</p>
      )}
    </div>
  );
}

export default AttendanceReport;
