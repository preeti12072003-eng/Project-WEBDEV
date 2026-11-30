require('dotenv').config();
const m = require('mongoose');
const U = require('./models/User');

const email = 'admin@foodrescue.com';
const pass = 'Admin@123';

(async () => {
  try {
    await m.connect(process.env.MONGO_URI);
    console.log('DB:', m.connection.name);
    const u = await U.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!u) {
      console.log('RESULT: is email ka user is database mein hai hi nahi');
    } else {
      console.log('role:', u.role, '| status:', u.status);
      console.log('password match:', await u.matchPassword(pass));
    }
  } catch (e) {
    console.log('ERROR:', e.message);
  } finally {
    await m.disconnect();
  }
})();