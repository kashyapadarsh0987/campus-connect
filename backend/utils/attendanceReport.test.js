// Run with: node utils/attendanceReport.test.js
const assert = require('assert');
const { buildReport, reportToCsv, csvCell } = require('./attendanceReport');

const students = [
  { _id: 's1', name: 'Asha', email: 'asha@example.com' },
  { _id: 's2', name: '=HYPERLINK("x")', email: 'b@example.com' }
];
const sessions = [
  { _id: 'b', startedAt: '2026-12-02T04:00:00Z', status: 'closed', records: [{ student: 's1', method: 'face' }] },
  { _id: 'a', startedAt: '2026-12-01T04:00:00Z', status: 'closed', records: [{ student: 's1', method: 'manual' }, { student: 's2', method: 'face' }] }
];

const report = buildReport(students, sessions);
assert.deepStrictEqual(report.sessions.map((s) => s.id), ['a', 'b']);
assert.strictEqual(report.rows[0].present, 2);
assert.strictEqual(report.rows[0].percentage, 100);
assert.strictEqual(report.rows[1].present, 1);
assert.strictEqual(report.rows[1].percentage, 50);
assert.deepStrictEqual(report.rows[1].marks.map((m) => m.present), [true, false]);

assert.strictEqual(buildReport(students, []).rows[0].percentage, null);

assert.strictEqual(csvCell('say "hi"'), '"say ""hi"""');
assert.strictEqual(csvCell('=1+1'), '"\'=1+1"');

const csv = reportToCsv(report);
const lines = csv.trim().split('\r\n');
assert.strictEqual(lines.length, 3);
assert.ok(lines[1].includes('"P","P","2","2","100"'));
assert.ok(lines[2].startsWith('"\'=HYPERLINK'));

console.log('attendanceReport tests passed');
