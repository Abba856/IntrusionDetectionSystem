const mongoose = require('mongoose');

const cameraSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  rtspUrl: {
    type: String,
    required: true
  },
  username: {
    type: String,
    trim: true
  },
  password: {
    type: String,
    trim: true
  },
  enabled: {
    type: Boolean,
    default: true
  },
  fps: {
    type: Number,
    default: 15,
    min: 1,
    max: 60
  },
  width: {
    type: Number,
    default: 1920,
    min: 320,
    max: 3840
  },
  height: {
    type: Number,
    default: 1080,
    min: 240,
    max: 2160
  },
  detectionEnabled: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    enum: ['connected', 'disconnected', 'error'],
    default: 'disconnected'
  },
  location: {
    type: String,
    trim: true,
    maxlength: 200
  },
  snapshotUrl: {
    type: String
  },
  streamUrl: {
    type: String
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Camera', cameraSchema);