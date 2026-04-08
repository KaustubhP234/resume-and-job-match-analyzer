const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  jobTitle:    { type: String, required: true },
  company:     { type: String, required: true },
  location:    { type: String, default: '' },
  jobUrl:      { type: String, default: '' },
  status:      {
    type: String,
    enum: ['Applied', 'Interview Scheduled', 'Technical Round', 'Offer Received', 'Rejected', 'Withdrawn'],
    default: 'Applied',
  },
  matchScore:  { type: Number, default: 0 },
  notes:       { type: String, default: '' },
  appliedAt:   { type: Date, default: Date.now },
  source:      { type: String, default: 'Manual' },
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
