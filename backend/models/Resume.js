const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema({
  type: { type: String }, // internship/course/hackathon/project
  title: String,
  provider: String,
  startedAt: Date,
  endedAt: Date,
  description: { type: [String], default: [] }, // now supports array
  verified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const ResumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String },   // extracted from PDF
  email: { type: String },  // extracted from PDF
  summary: { type: String, default: '' },
  skills: [String],
  experiences: [ActivitySchema],
  projects: [ActivitySchema],
  courses: [ActivitySchema],
  achievements: [ActivitySchema],
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Resume', ResumeSchema);
