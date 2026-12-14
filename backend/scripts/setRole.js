// Give a user a role from the command line, for example to make the first
// teacher or admin before anyone can use the admin page.
// Usage (from the backend folder): node scripts/setRole.js someone@college.edu teacher
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/user');

const [email, role] = process.argv.slice(2);
const ROLES = ['student', 'teacher', 'admin'];

if (!email || !ROLES.includes(role)) {
  console.log('Usage: node scripts/setRole.js <email> <student|teacher|admin>');
  process.exit(1);
}

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOneAndUpdate({ email }, { role }, { returnDocument: 'after' });
  if (!user) {
    console.log(`No user found with email ${email}`);
  } else {
    console.log(`${user.name} <${user.email}> is now a ${user.role}`);
  }
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
