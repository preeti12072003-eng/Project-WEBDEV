const mongoose = require('mongoose');

// Feedback: a receiver writes about a donor (visible to that donor and the admin).
// Complaint: a donor or receiver reports another user to the admin.
const complaintSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // who sent it
    targetId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // who it is about
    type: { type: String, enum: ['feedback', 'complaint'], default: 'complaint' },
    subject: { type: String, required: true, trim: true, maxlength: 100 },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    // Only complaints use the open/resolved flow; feedback is stored as 'resolved'.
    status: { type: String, enum: ['open', 'resolved'], default: 'open' },
    adminReply: { type: String, trim: true, maxlength: 1000, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Complaint', complaintSchema);