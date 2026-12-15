const assert = require('assert');
const { checkPortal } = require('./portals');

assert.strictEqual(checkPortal('student', 'student'), null);
assert.strictEqual(checkPortal('teacher', 'teacher'), null);
assert.strictEqual(checkPortal('admin', 'admin'), null);

const studentOnTeacher = checkPortal('teacher', 'student');
assert.strictEqual(studentOnTeacher.status, 403);
assert.strictEqual(studentOnTeacher.loginPath, '/login');

const studentOnAdmin = checkPortal('admin', 'student');
assert.strictEqual(studentOnAdmin.status, 403);

const teacherOnAdmin = checkPortal('admin', 'teacher');
assert.strictEqual(teacherOnAdmin.status, 403);
assert.strictEqual(teacherOnAdmin.loginPath, '/teacher/login');

const adminOnStudent = checkPortal('student', 'admin');
assert.strictEqual(adminOnStudent.status, 403);
assert.strictEqual(adminOnStudent.loginPath, '/admin/login');

assert.strictEqual(checkPortal('superuser', 'admin').status, 400);

console.log('portals tests passed');
