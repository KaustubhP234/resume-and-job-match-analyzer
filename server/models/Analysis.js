const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  matchScore:   { type: Number, required: true },
  atsScore:     { type: Number, required: true },
  keywordRate:  { type: Number, required: true },
  matchedKw:    { type: [String], default: [] },
  missingKw:    { type: [{ word: String, freq: Number }], default: [] },
  sections:     { type: Object, default: {} },
  sectionScores:{ type: Object, default: {} },
  atsDetails:   { type: Object, default: {} },
  jobDescSnippet:{ type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Analysis', analysisSchema);
