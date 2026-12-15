const assert = require('assert');
const { validateStaffAccount, emailMatcher, normalizeEmail } = require('./accounts');

const good = { name: 'Asha Rao', email: 'Asha@College.edu', password: 'Teach#2026' };
assert.strictEqual(validateStaffAccount(good), null);
assert.ok(validateStaffAccount({ ...good, name: ' ' }));
assert.ok(validateStaffAccount({ ...good, email: 'not-an-email' }));
assert.ok(validateStaffAccount({ ...good, password: 'short1!' }));
assert.ok(validateStaffAccount({ ...good, password: 'nouppercase1!' }));
assert.ok(validateStaffAccount({ ...good, password: 'NoNumber!!' }));
assert.ok(validateStaffAccount({ ...good, password: 'NoSymbol123' }));
assert.ok(validateStaffAccount({ ...good, password: { $ne: null } }));

assert.strictEqual(normalizeEmail('  Asha@College.EDU '), 'asha@college.edu');
assert.ok(emailMatcher('asha@college.edu').test('Asha@College.edu'));
assert.ok(!emailMatcher('a.b@x.com').test('aXb@x.com'));

console.log('accounts tests passed');
