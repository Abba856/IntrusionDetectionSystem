const express = require('express');
const Zone = require('../models/Zone');
const Camera = require('../models/Camera');
const { authenticateToken } = require('../middleware/auth');
const { body, validationResult, param } = require('express-validator');

const router = express.Router();

// Get all zones for the authenticated user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const zones = await Zone.find({ userId: req.userId })
      .populate('cameraId', 'name')
      .sort({ createdAt: -1 });

    // Format the response to include camera name
    const formattedZones = zones.map(zone => ({
      ...zone.toObject(),
      cameraName: zone.cameraId?.name || 'Unknown Camera'
    }));

    res.json(formattedZones);
  } catch (error) {
    console.error('Get zones error:', error);
    res.status(500).json({ error: 'Server error while fetching zones' });
  }
});

// Get a specific zone
router.get('/:id', authenticateToken, [
  param('id').isMongoId().withMessage('Invalid zone ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const zone = await Zone.findOne({
      _id: req.params.id,
      userId: req.userId
    }).populate('cameraId', 'name');

    if (!zone) {
      return res.status(404).json({ error: 'Zone not found' });
    }

    res.json({
      ...zone.toObject(),
      cameraName: zone.cameraId?.name || 'Unknown Camera'
    });
  } catch (error) {
    console.error('Get zone error:', error);
    res.status(500).json({ error: 'Server error while fetching zone' });
  }
});

// Create a new zone
router.post('/', authenticateToken, [
  body('name')
    .notEmpty()
    .withMessage('Zone name is required')
    .isLength({ max: 100 })
    .withMessage('Zone name must be less than 100 characters'),
  body('cameraId')
    .custom((value) => {
      // Allow either a valid MongoDB ObjectId or the special webcam ID
      return require('mongoose').Types.ObjectId.isValid(value) || value === 'webcam-001';
    })
    .withMessage('Valid camera ID is required'),
  body('zoneType')
    .optional()
    .isIn(['restricted', 'monitored', 'exclusion'])
    .withMessage('Zone type must be restricted, monitored, or exclusion'),
  body('intrusionTimeout')
    .optional()
    .isInt({ min: 1, max: 300 })
    .withMessage('Intrusion timeout must be between 1 and 300 seconds'),
  body('minObjects')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Minimum objects must be between 1 and 10'),
  body('severity')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Severity must be between 1 and 5'),
  body('points')
    .optional()
    .isArray({ min: 3 })
    .withMessage('At least 3 points are required to define a zone')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Verify that the camera belongs to the user
    const camera = await Camera.findOne({
      _id: req.body.cameraId,
      userId: req.userId
    });

    if (!camera) {
      return res.status(404).json({ error: 'Camera not found or does not belong to user' });
    }

    const {
      name,
      cameraId,
      zoneType,
      enabled,
      intrusionTimeout,
      minObjects,
      severity,
      description,
      points
    } = req.body;

    const zone = new Zone({
      name,
      cameraId,
      zoneType,
      enabled,
      intrusionTimeout,
      minObjects,
      severity,
      description,
      points,
      userId: req.userId
    });

    await zone.save();

    // Populate camera name for response
    await zone.populate('cameraId', 'name');

    res.status(201).json({
      ...zone.toObject(),
      cameraName: zone.cameraId?.name || 'Unknown Camera'
    });
  } catch (error) {
    console.error('Create zone error:', error);
    res.status(500).json({ error: 'Server error while creating zone' });
  }
});

// Update a zone
router.put('/:id', authenticateToken, [
  param('id').isMongoId().withMessage('Invalid zone ID'),
  body('name')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Zone name must be less than 100 characters'),
  body('zoneType')
    .optional()
    .isIn(['restricted', 'monitored', 'exclusion'])
    .withMessage('Zone type must be restricted, monitored, or exclusion'),
  body('intrusionTimeout')
    .optional()
    .isInt({ min: 1, max: 300 })
    .withMessage('Intrusion timeout must be between 1 and 300 seconds'),
  body('minObjects')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Minimum objects must be between 1 and 10'),
  body('severity')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Severity must be between 1 and 5'),
  body('points')
    .optional()
    .isArray({ min: 3 })
    .withMessage('At least 3 points are required to define a zone')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const zone = await Zone.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!zone) {
      return res.status(404).json({ error: 'Zone not found' });
    }

    // If cameraId is being updated, verify it belongs to the user
    if (req.body.cameraId) {
      const camera = await Camera.findOne({
        _id: req.body.cameraId,
        userId: req.userId
      });

      if (!camera) {
        return res.status(404).json({ error: 'Camera not found or does not belong to user' });
      }
    }

    const updates = req.body;
    Object.keys(updates).forEach(key => {
      if (key !== 'userId') { // Prevent changing userId
        zone[key] = updates[key];
      }
    });

    await zone.save();

    // Populate camera name for response
    await zone.populate('cameraId', 'name');

    res.json({
      ...zone.toObject(),
      cameraName: zone.cameraId?.name || 'Unknown Camera'
    });
  } catch (error) {
    console.error('Update zone error:', error);
    res.status(500).json({ error: 'Server error while updating zone' });
  }
});

// Delete a zone
router.delete('/:id', authenticateToken, [
  param('id').isMongoId().withMessage('Invalid zone ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const zone = await Zone.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!zone) {
      return res.status(404).json({ error: 'Zone not found' });
    }

    res.json({ message: 'Zone deleted successfully' });
  } catch (error) {
    console.error('Delete zone error:', error);
    res.status(500).json({ error: 'Server error while deleting zone' });
  }
});

module.exports = router;