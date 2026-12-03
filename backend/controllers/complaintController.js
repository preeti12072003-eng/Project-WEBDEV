const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const User = require('../models/User');

// POST /api/complaints  (donor, receiver)
// - feedback : receiver -> donor only
// - complaint: donor -> receiver, or receiver -> donor (goes to the admin)
exports.createComplaint = async (req, res) => {
  try {
    const { type = 'complaint', targetId, subject, message } = req.body;

    if (!['feedback', 'complaint'].includes(type)) {
      return res.status(400).json({ message: "Type must be 'feedback' or 'complaint'" });
    }
    if (!targetId || !subject || !message) {
      return res.status(400).json({ message: 'Please select who it is about and fill subject and message' });
    }
    if (type === 'feedback' && req.user.role !== 'receiver') {
      return res.status(403).json({ message: 'Only receivers can give feedback to donors' });
    }

    // The target must be a verified (active) user of the opposite role.
    const expectedRole = req.user.role === 'donor' ? 'receiver' : 'donor';
    const target = mongoose.isValidObjectId(targetId) ? await User.findById(targetId) : null;
    if (!target || target.role !== expectedRole || target.status !== 'active') {
      return res.status(400).json({ message: 'Please select a valid verified user from the list' });
    }

    const complaint = await Complaint.create({
      userId: req.user._id,
      targetId: target._id,
      type,
      subject,
      message,
      status: type === 'feedback' ? 'resolved' : 'open',
    });
    res.status(201).json(complaint);
  } catch (err) {
    const code = err.name === 'ValidationError' ? 400 : 500;
    res.status(code).json({ message: 'Could not submit', error: err.message });
  }
};

// GET /api/complaints/mine  (donor, receiver) - what I have sent
exports.getMyComplaints = async (req, res) => {
  try {
    const list = await Complaint.find({ userId: req.user._id })
      .populate('targetId', 'name')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch', error: err.message });
  }
};

// GET /api/complaints/feedback-received  (donor) - feedback receivers gave me
exports.getFeedbackReceived = async (req, res) => {
  try {
    const list = await Complaint.find({ targetId: req.user._id, type: 'feedback' })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch', error: err.message });
  }
};

// GET /api/complaints  (admin) - everything, with sender and target
exports.getAllComplaints = async (req, res) => {
  try {
    const list = await Complaint.find()
      .populate('userId', 'name email role')
      .populate('targetId', 'name email role')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch', error: err.message });
  }
};

// PATCH /api/complaints/:id/resolve  (admin) - mark a complaint resolved, optional reply
exports.resolveComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Not found' });
    if (complaint.type !== 'complaint') {
      return res.status(400).json({ message: 'Only complaints can be resolved' });
    }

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