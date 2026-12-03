require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const User = require('./models/User');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/food', require('./routes/foodRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/complaints', require('./routes/complaintRoutes'));
app.use('/api/users', require('./routes/userRoutes'));

// Unknown API route
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Makes sure an admin account exists every time the server starts.
// - creates it if missing
// - if it exists, forces role=admin, status=active and password from .env
// Login details are printed in the terminal (development only).
async function ensureAdmin() {
  const email = (process.env.ADMIN_EMAIL || 'admin@foodrescue.com').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || 'Admin@12345';

  let admin = await User.findOne({ email });
  if (!admin) {
    admin = new User({
      name: process.env.ADMIN_NAME || 'System Admin',
      email,
      phone: '0000000000',
      address: 'Head Office',
    });
  }
  admin.password = password; // hashed automatically by the User model
  admin.role = 'admin';
  admin.status = 'active';
  await admin.save();

  if (process.env.NODE_ENV !== 'production') {
    console.log('----------------------------------------');
    console.log(' ADMIN LOGIN');
    console.log(' Email   :', email);
    console.log(' Password:', password);
    console.log('----------------------------------------');
  }
}

const PORT = process.env.PORT || 5000;
connectDB()
  .then(ensureAdmin)
  .catch((err) => console.error('Admin setup failed:', err.message))
  .finally(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  });