const mongoose = require('mongoose');

const pointSchema = new mongoose.Schema({
  x: { type: Number, required: true },
  y: { type: Number, required: true }
});

const zoneSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  cameraId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Camera',
    required: true
  },
  zoneType: {
    type: String,
    enum: ['restricted', 'monitored', 'exclusion'],
    default: 'restricted'
  },
  enabled: {
    type: Boolean,
    default: true
  },
  intrusionTimeout: {
    type: Number,
    default: 30, // seconds
    min: 1,
    max: 300
  },
  minObjects: {
    type: Number,
    default: 1,
    min: 1,
    max: 10
  },
  severity: {
    type: Number,
    default: 1,
    min: 1,
    max: 5
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  points: [pointSchema], // Array of points defining the zone polygon
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Zone', zoneSchema);