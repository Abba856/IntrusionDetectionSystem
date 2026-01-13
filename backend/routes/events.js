const express = require('express');
const Event = require('../models/Event');
const Camera = require('../models/Camera');
const Zone = require('../models/Zone');
const { authenticateToken } = require('../middleware/auth');
const { query, validationResult } = require('express-validator');

const router = express.Router();

// Get all events for the authenticated user
router.get('/', authenticateToken, [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Limit must be between 1 and 1000'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid ISO 8601 date'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid ISO 8601 date'),
  query('cameraId')
    .optional()
    .isMongoId()
    .withMessage('Camera ID must be a valid MongoDB ID'),
  query('zoneId')
    .optional()
    .isMongoId()
    .withMessage('Zone ID must be a valid MongoDB ID'),
  query('minSeverity')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Minimum severity must be between 1 and 5'),
  query('maxSeverity')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Maximum severity must be between 1 and 5')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      limit = 50,
      page = 1,
      startDate,
      endDate,
      cameraId,
      zoneId,
      minSeverity,
      maxSeverity
    } = req.query;

    // Build query object
    const queryObj = { userId: req.userId };

    if (startDate || endDate) {
      queryObj.timestamp = {};
      if (startDate) queryObj.timestamp.$gte = new Date(startDate);
      if (endDate) queryObj.timestamp.$lte = new Date(endDate);
    }

    if (cameraId) queryObj.cameraId = cameraId;
    if (zoneId) queryObj.zoneId = zoneId;
    if (minSeverity) queryObj.severity = { $gte: parseInt(minSeverity) };
    if (maxSeverity) {
      if (queryObj.severity) {
        queryObj.severity.$lte = parseInt(maxSeverity);
      } else {
        queryObj.severity = { $lte: parseInt(maxSeverity) };
      }
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Query events with population
    const events = await Event.find(queryObj)
      .populate('cameraId', 'name')
      .populate('zoneId', 'name')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination info
    const totalCount = await Event.countDocuments(queryObj);

    // Format the response to include camera and zone names
    const formattedEvents = events.map(event => ({
      ...event.toObject(),
      cameraName: event.cameraId?.name || 'Unknown Camera',
      zoneName: event.zoneId?.name || 'Unknown Zone'
    }));

    res.json({
      events: formattedEvents,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalEvents: totalCount,
        hasNextPage: skip + events.length < totalCount,
        hasPrevPage: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Server error while fetching events' });
  }
});

// Get a specific event
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      userId: req.userId
    })
      .populate('cameraId', 'name')
      .populate('zoneId', 'name');

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({
      ...event.toObject(),
      cameraName: event.cameraId?.name || 'Unknown Camera',
      zoneName: event.zoneId?.name || 'Unknown Zone'
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ error: 'Server error while fetching event' });
  }
});

// Create a new event (typically called by the detection system)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      cameraId,
      zoneId,
      objectClasses,
      confidence,
      severity,
      description,
      imageUrl,
      videoClipUrl
    } = req.body;

    // Verify that the camera and zone belong to the user
    const [camera, zone] = await Promise.all([
      Camera.findOne({ _id: cameraId, userId: req.userId }),
      Zone.findOne({ _id: zoneId, userId: req.userId })
    ]);

    if (!camera) {
      return res.status(404).json({ error: 'Camera not found or does not belong to user' });
    }

    if (!zone) {
      return res.status(404).json({ error: 'Zone not found or does not belong to user' });
    }

    const event = new Event({
      cameraId,
      zoneId,
      objectClasses: Array.isArray(objectClasses) ? objectClasses : [objectClasses],
      confidence,
      severity,
      description,
      imageUrl,
      videoClipUrl,
      userId: req.userId
    });

    await event.save();

    // Populate camera and zone names for response
    await event.populate('cameraId', 'name');
    await event.populate('zoneId', 'name');

    res.status(201).json({
      ...event.toObject(),
      cameraName: event.cameraId?.name || 'Unknown Camera',
      zoneName: event.zoneId?.name || 'Unknown Zone'
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Server error while creating event' });
  }
});

// Get events statistics
router.get('/stats/:period?', authenticateToken, async (req, res) => {
  try {
    const period = req.params.period || 'day'; // day, week, month, year
    const now = new Date();
    let startDate = new Date();

    // Set start date based on period
    switch (period) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      case 'day':
      default:
        startDate.setDate(now.getDate() - 1);
        break;
    }

    // Get event counts by severity
    const severityCounts = await Event.aggregate([
      { $match: { 
        userId: req.userId,
        timestamp: { $gte: startDate }
      }},
      { $group: {
        _id: '$severity',
        count: { $sum: 1 }
      }}
    ]);

    // Get event counts by object class
    const objectClassCounts = await Event.aggregate([
      { $match: { 
        userId: req.userId,
        timestamp: { $gte: startDate }
      }},
      { $unwind: '$objectClasses' },
      { $group: {
        _id: '$objectClasses',
        count: { $sum: 1 }
      }}
    ]);

    // Get events by camera
    const eventsByCamera = await Event.aggregate([
      { $match: { 
        userId: req.userId,
        timestamp: { $gte: startDate }
      }},
      { $group: {
        _id: '$cameraId',
        count: { $sum: 1 }
      }}
    ]);

    // Get total count
    const totalCount = await Event.countDocuments({
      userId: req.userId,
      timestamp: { $gte: startDate }
    });

    res.json({
      period,
      startDate,
      endDate: now,
      totalCount,
      severityCounts: severityCounts.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      objectClassCounts: objectClassCounts.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      eventsByCamera,
      averageConfidence: await Event.aggregate([
        { $match: { 
          userId: req.userId,
          timestamp: { $gte: startDate }
        }},
        { $group: {
          _id: null,
          avgConfidence: { $avg: '$confidence' }
        }}
      ]).then(result => result[0]?.avgConfidence || 0)
    });
  } catch (error) {
    console.error('Get events stats error:', error);
    res.status(500).json({ error: 'Server error while fetching events statistics' });
  }
});

module.exports = router;