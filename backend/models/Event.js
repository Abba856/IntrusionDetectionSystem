const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  cameraId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Camera',
    required: true
  },
  zoneId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Zone',
    required: true
  },
  objectClasses: [{
    type: String,
    required: true
  }],
  confidence: {
    type: Number,
    min: 0,
    max: 1
  },
  severity: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  imageUrl: {
    type: String
  },
  videoClipUrl: {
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

// Index for efficient querying
eventSchema.index({ timestamp: -1 });
eventSchema.index({ cameraId: 1, timestamp: -1 });
eventSchema.index({ zoneId: 1, timestamp: -1 });
eventSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('Event', eventSchema);