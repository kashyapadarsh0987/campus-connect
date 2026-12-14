// Builds an attendance report for a class from its sessions. Pure functions,
// so they can be tested without a database.

const toId = (v) => (v && v._id ? v._id.toString() : String(v));

const buildReport = (students, sessions) => {
  const orderedSessions = [...sessions].sort((a, b) => new Date(a.startedAt) - new Date(b.startedAt));

  const rows = students.map((s) => {
    const studentId = toId(s);
    const marks = orderedSessions.map((session) => {
      const record = (session.records || []).find((r) => toId(r.student) === studentId);
      return record ? { present: true, method: record.method } : { present: false };
    });
    const presentCount = marks.filter((m) => m.present).length;
    const total = orderedSessions.length;
    return {
      studentId,
      name: s.name,
      email: s.email,
      marks,
      present: presentCount,
      total,
      percentage: total ? Math.round((presentCount / total) * 1000) / 10 : null
    };
  });

  return {
    sessions: orderedSessions.map((s) => ({
      id: toId(s),
      startedAt: s.startedAt,
      status: s.status,
      presentCount: (s.records || []).length
    })),
    rows
  };
};

// Quote a CSV cell, and stop spreadsheet apps treating names as formulas.
const csvCell = (value) => {
  let text = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

const formatDate = (date, timeZone) =>
  new Date(date).toLocaleString('en-IN', {
    timeZone,
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });

const reportToCsv = (report, timeZone = 'Asia/Kolkata') => {
  const header = [
    'Student',
    'Email',
    ...report.sessions.map((s) => formatDate(s.startedAt, timeZone)),
    'Present',
    'Total',
    'Attendance %'
  ];
  const lines = [header.map(csvCell).join(',')];
  for (const row of report.rows) {
    lines.push([
      row.name,
      row.email,
      ...row.marks.map((m) => (m.present ? 'P' : 'A')),
      row.present,
      row.total,
      row.percentage === null ? '' : row.percentage
    ].map(csvCell).join(','));
  }
  return lines.join('\r\n') + '\r\n';
};

module.exports = { buildReport, reportToCsv, csvCell };
