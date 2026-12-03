const Complaint = require('../models/Complaint');

// POST /api/complaints  (donor, receiver) - submit a complaint or feedback
exports.createComplaint = async (req, res) => {
  try {
    const { type, subject, message } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message are required' });
    }
    if (type && !['feedback', 'complaint'].includes(type)) {
      return res.status(400).json({ message: "Type must be 'feedback' or 'complaint'" });
    }
    const complaint = await Complaint.create({
      userId: req.user._id,
      type: type || 'feedback',
      subject,
      message,
    });
    res.status(201).json(complaint);
  } catch (err) {
    // Mongoose validation errors (e.g. text too long) are the user's mistake
    const code = err.name === 'ValidationError' ? 400 : 500;
    res.status(code).json({ message: 'Could not submit', error: err.message });
  }
};

// GET /api/complaints/mine  (donor, receiver) - my own submissions
exports.getMyComplaints = async (req, res) => {
  try {
    const list = await Complaint.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch', error: err.message });
  }
};

// GET /api/complaints  (admin) - everything, newest first
exports.getAllComplaints = async (req, res) => {
  try {
    const list = await Complaint.find()
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch', error: err.message });
  }
};

// PATCH /api/complaints/:id/resolve  (admin) - mark resolved, optional reply
exports.resolveComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Not found' });

    complaint.status = 'resolved';
    if (typeof req.body.adminReply === 'string') {
      complaint.adminReply = req.body.adminReply;
    }
    await complaint.save();
    res.json(complaint);
  } catch (err) {
    const code = err.name === 'ValidationError' ? 400 : 500;
    res.status(code).json({ message: 'Could not update', error: err.message });
  }
};