// Create a teacher or admin account from the command line, for example the
// very first admin (open sign-up only makes student accounts).
// Usage (from the backend folder):
//   node scripts/createUser.js admin you@college.edu "Your Name"
// It then asks for the password, so the password does not end up in your
// terminal history.
require('dotenv').config();
const readline = require('readline');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/user');
const { normalizeEmail, emailMatcher, validateStaffAccount } = require('../utils/accounts');

const [role, email, ...nameParts] = process.argv.slice(2);
const name = nameParts.join(' ').trim();

if (!['teacher', 'admin'].includes(role) || !email || !name) {
  console.log('Usage: node scripts/createUser.js <teacher|admin> <email> "<full name>"');
  process.exit(1);
}

// Ask a question without showing what is typed.
const askHidden = (question) => new Promise((resolve) => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  let asked = false;
  rl._writeToOutput = (text) => {
    if (!asked) {
      rl.output.write(text);
      asked = true;
    }
  };
  rl.question(question, (answer) => {
    rl.output.write('\n');
    rl.close();
    resolve(answer);
  });
});

(async () => {
  console.log('Password: at least 8 characters, with a capital letter, a number and a symbol.');
  const password = await askHidden('Password: ');
  const again = await askHidden('Type the password again: ');
  if (password !== again) {
    console.log('The passwords do not match. Nothing was created.');
    process.exit(1);
  }
  const problem = validateStaffAccount({ name, email, password });
  if (problem) {
    console.log(`${problem}. Nothing was created.`);
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  const cleanEmail = normalizeEmail(email);
  const existing = await User.findOne({ email: emailMatcher(cleanEmail) });
  if (existing) {
    console.log(`An account with ${existing.email} already exists (role: ${existing.role}).`);
    console.log(`To change its role instead, run: node scripts/setRole.js ${existing.email} ${role}`);
  } else {
    const user = await User.create({
      name,
      email: cleanEmail,
      password: await bcrypt.hash(password, 10),
      role,
      emailVerified: true
    });
    const loginPage = role === 'admin' ? '/admin/login' : '/teacher/login';
    console.log(`Created ${user.role} account for ${user.name} <${user.email}>. Sign in at ${loginPage}.`);
  }
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
