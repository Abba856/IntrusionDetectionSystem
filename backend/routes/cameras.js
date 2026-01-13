const express = require('express');
const Camera = require('../models/Camera');
const { authenticateToken } = require('../middleware/auth');
const { body, validationResult, param } = require('express-validator');

const router = express.Router();

// Get all cameras for the authenticated user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const cameras = await Camera.find({ userId: req.userId })
      .sort({ createdAt: -1 });

    res.json(cameras);
  } catch (error) {
    console.error('Get cameras error:', error);
    res.status(500).json({ error: 'Server error while fetching cameras' });
  }
});

// Get a specific camera
router.get('/:id', authenticateToken, [
  param('id').isMongoId().withMessage('Invalid camera ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const camera = await Camera.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!camera) {
      return res.status(404).json({ error: 'Camera not found' });
    }

    res.json(camera);
  } catch (error) {
    console.error('Get camera error:', error);
    res.status(500).json({ error: 'Server error while fetching camera' });
  }
});

// Create a new camera
router.post('/', authenticateToken, [
  body('name')
    .notEmpty()
    .withMessage('Camera name is required')
    .isLength({ max: 100 })
    .withMessage('Camera name must be less than 100 characters'),
  body('rtspUrl')
    .notEmpty()
    .withMessage('RTSP URL is required')
    .matches(/^rtsp:\/\/.+/)
    .withMessage('Please provide a valid RTSP URL'),
  body('fps')
    .optional()
    .isInt({ min: 1, max: 60 })
    .withMessage('FPS must be between 1 and 60'),
  body('width')
    .optional()
    .isInt({ min: 320, max: 3840 })
    .withMessage('Width must be between 320 and 3840'),
  body('height')
    .optional()
    .isInt({ min: 240, max: 2160 })
    .withMessage('Height must be between 240 and 2160')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      name,
      rtspUrl,
      username,
      password,
      enabled,
      fps,
      width,
      height,
      detectionEnabled,
      location
    } = req.body;

    const camera = new Camera({
      name,
      rtspUrl,
      username,
      password,
      enabled,
      fps,
      width,
      height,
      detectionEnabled,
      location,
      userId: req.userId
    });

    await camera.save();

    res.status(201).json(camera);
  } catch (error) {
    console.error('Create camera error:', error);
    res.status(500).json({ error: 'Server error while creating camera' });
  }
});

// Update a camera
router.put('/:id', authenticateToken, [
  param('id').isMongoId().withMessage('Invalid camera ID'),
  body('name')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Camera name must be less than 100 characters'),
  body('rtspUrl')
    .optional()
    .isURL()
    .withMessage('Please provide a valid RTSP URL'),
  body('fps')
    .optional()
    .isInt({ min: 1, max: 60 })
    .withMessage('FPS must be between 1 and 60'),
  body('width')
    .optional()
    .isInt({ min: 320, max: 3840 })
    .withMessage('Width must be between 320 and 3840'),
  body('height')
    .optional()
    .isInt({ min: 240, max: 2160 })
    .withMessage('Height must be between 240 and 2160')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const camera = await Camera.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!camera) {
      return res.status(404).json({ error: 'Camera not found' });
    }

    const updates = req.body;
    Object.keys(updates).forEach(key => {
      if (key !== 'userId') { // Prevent changing userId
        camera[key] = updates[key];
      }
    });

    await camera.save();

    res.json(camera);
  } catch (error) {
    console.error('Update camera error:', error);
    res.status(500).json({ error: 'Server error while updating camera' });
  }
});

// Delete a camera
router.delete('/:id', authenticateToken, [
  param('id').isMongoId().withMessage('Invalid camera ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const camera = await Camera.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!camera) {
      return res.status(404).json({ error: 'Camera not found' });
    }

    res.json({ message: 'Camera deleted successfully' });
  } catch (error) {
    console.error('Delete camera error:', error);
    res.status(500).json({ error: 'Server error while deleting camera' });
  }
});

// Get camera snapshot (placeholder - would connect to actual camera in real implementation)
router.get('/:id/snapshot', authenticateToken, [
  param('id').isMongoId().withMessage('Invalid camera ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const camera = await Camera.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!camera) {
      return res.status(404).json({ error: 'Camera not found' });
    }

    // In a real implementation, this would fetch an actual snapshot from the camera
    // For now, we'll return a placeholder response
    res.json({
      cameraId: camera._id,
      timestamp: new Date(),
      snapshotUrl: `/api/v1/streams/snapshot/${camera._id}`,
      message: 'Snapshot endpoint - would return actual camera snapshot in full implementation'
    });
  } catch (error) {
    console.error('Get snapshot error:', error);
    res.status(500).json({ error: 'Server error while getting snapshot' });
  }
});

// Get camera stream (placeholder)
router.get('/:id/stream', authenticateToken, [
  param('id').isMongoId().withMessage('Invalid camera ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const camera = await Camera.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!camera) {
      return res.status(404).json({ error: 'Camera not found' });
    }

    // In a real implementation, this would stream video from the camera
    // For now, we'll return a placeholder response
    res.json({
      cameraId: camera._id,
      streamUrl: `/api/v1/streams/feed/${camera._id}`,
      message: 'Stream endpoint - would return actual camera stream in full implementation'
    });
  } catch (error) {
    console.error('Get stream error:', error);
    res.status(500).json({ error: 'Server error while getting stream' });
  }
});

module.exports = router;