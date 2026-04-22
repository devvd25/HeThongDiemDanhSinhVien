const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const auth = require('../middleware/auth');
const AttendanceSession = require('../models/AttendanceSession');
const Class = require('../models/Class');

// Generate QR Code for attendance session
router.post('/generate', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { classId, sessionName, startTime, endTime, location, locationCoords, maxDistance, gpsRequired } = req.body;

    // Verify class ownership
    const classData = await Class.findById(classId);
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    if (classData.teacher.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Generate unique QR code identifier
    const qrCodeId = uuidv4();
    const qrCodeData = JSON.stringify({
      sessionId: qrCodeId,
      classId,
      timestamp: Date.now()
    });

    // Generate QR code image
    const qrCodeImage = await QRCode.toDataURL(qrCodeData);

    // Create attendance session
    const session = new AttendanceSession({
      class: classId,
      sessionName,
      qrCode: qrCodeId,
      qrCodeImage,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      location,
      locationCoords,
      maxDistance: maxDistance || 100,
      gpsRequired: gpsRequired !== undefined ? gpsRequired : true,
      createdBy: req.user.userId
    });

    await session.save();
    await session.populate('class', 'className classCode');

    // Emit real-time event
    const io = req.app.get('io');
    console.log('📢 Emitting new-session event:', session.sessionName);
    io.emit('new-session', {
      _id: session._id,
      sessionName: session.sessionName,
      class: session.class,
      startTime: session.startTime,
      endTime: session.endTime
    });

    res.status(201).json(session);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify QR code
router.post('/verify', async (req, res) => {
  try {
    const { qrCodeData } = req.body;
    const parsedData = JSON.parse(qrCodeData);
    
    const session = await AttendanceSession.findOne({ 
      qrCode: parsedData.sessionId 
    }).populate('class', 'className classCode');

    if (!session) {
      return res.status(404).json({ message: 'Invalid QR code' });
    }

    const now = new Date();
    if (now < session.startTime) {
      return res.status(400).json({ 
        message: 'Buổi học chưa bắt đầu',
        detail: `Thời gian bắt đầu: ${session.startTime.toLocaleString('vi-VN')}`
      });
    }
    
    if (now > session.endTime) {
      return res.status(400).json({ 
        message: 'Buổi học đã kết thúc',
        detail: `Thời gian kết thúc: ${session.endTime.toLocaleString('vi-VN')}`
      });
    }

    res.json({
      valid: true,
      session: {
        _id: session._id,
        sessionName: session.sessionName,
        class: session.class,
        startTime: session.startTime,
        endTime: session.endTime,
        gpsRequired: session.gpsRequired,
        maxDistance: session.maxDistance,
        locationCoords: session.locationCoords
      }
    });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: 'Invalid QR code format' });
  }
});

module.exports = router;
