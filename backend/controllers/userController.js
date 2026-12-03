const User = require('../models/User');

// GET /api/users/directory  (donor, receiver)
// Verified (active) users of the OPPOSITE role: donors see NGOs/receivers,
// receivers see canteens/donors. Used by the feedback / complaint dropdowns.
exports.directory = async (req, res) => {
  try {
    const otherRole = req.user.role === 'donor' ? 'receiver' : 'donor';
    const users = await User.find({ role: otherRole, status: 'active' })
      .select('name address')
      .sort({ name: 1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch list', error: err.message });
  }
};