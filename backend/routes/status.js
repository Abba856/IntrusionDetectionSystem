const express = require('express');
const Camera = require('../models/Camera');
const Zone = require('../models/Zone');
const Event = require('../models/Event');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get system status for the authenticated user
router.get('/', authenticateToken, async (req, res) => {
  try {
    // Get user info
    const user = await User.findById(req.userId).select('username email role');

    // Get camera statistics
    const cameras = await Camera.find({ userId: req.userId });
    const camerasConnected = cameras.filter(cam => cam.status === 'connected').length;
    const camerasDisconnected = cameras.filter(cam => cam.status === 'disconnected').length;
    const camerasWithError = cameras.filter(cam => cam.status === 'error').length;

    // Get zone statistics
    const activeZones = await Zone.countDocuments({ 
      userId: req.userId, 
      enabled: true 
    });
    const inactiveZones = await Zone.countDocuments({ 
      userId: req.userId, 
      enabled: false 
    });

    // Get recent events (last 24 hours)
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    const recentEvents = await Event.countDocuments({ 
      userId: req.userId, 
      timestamp: { $gte: yesterday } 
    });

    // Get today's events by severity
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayEventsBySeverity = await Event.aggregate([
      {
        $match: {
          userId: req.userId,
          timestamp: { $gte: today }
        }
      },
      {
        $group: {
          _id: "$severity",
          count: { $sum: 1 }
        }
      }
    ]);

    // Format severity counts
    const severityCounts = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0
    };
    
    todayEventsBySeverity.forEach(item => {
      severityCounts[item._id] = item.count;
    });

    res.json({
      status: 'operational',
      timestamp: new Date(),
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      },
      cameras: {
        total: cameras.length,
        connected: camerasConnected,
        disconnected: camerasDisconnected,
        withError: camerasWithError
      },
      zones: {
        active: activeZones,
        inactive: inactiveZones,
        total: activeZones + inactiveZones
      },
      events: {
        recent: recentEvents,
        today: {
          total: todayEventsBySeverity.reduce((sum, item) => sum + item.count, 0),
          bySeverity: severityCounts
        }
      },
      system: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        cpu: process.cpuUsage ? process.cpuUsage() : null
      }
    });
  } catch (error) {
    console.error('Get status error:', error);
    res.status(500).json({ error: 'Server error while fetching system status' });
  }
});

// Get detailed system health
router.get('/health', authenticateToken, async (req, res) => {
  try {
    // Test database connectivity
    await Camera.estimatedDocumentCount();
    
    // Get basic stats
    const cameraCount = await Camera.countDocuments({ userId: req.userId });
    const zoneCount = await Zone.countDocuments({ userId: req.userId });
    const eventCount = await Event.countDocuments({ userId: req.userId });
    
    res.json({
      status: 'healthy',
      timestamp: new Date(),
      services: {
        database: 'connected',
        authentication: 'verified',
        storage: 'available'
      },
      counts: {
        cameras: cameraCount,
        zones: zoneCount,
        events: eventCount
      }
    });
  } catch (error) {
    console.error('Health check error:', error);
    res.status(503).json({
      status: 'degraded',
      error: 'Database connection issue',
      timestamp: new Date()
    });
  }
});

module.exports = router;