const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const AttendanceSession = require('../models/AttendanceSession');
const Class = require('../models/Class');

// Function to calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

// Check-in attendance
router.post('/checkin', auth, async (req, res) => {
  try {
    const { sessionId, latitude, longitude, faceImage } = req.body;

    const session = await AttendanceSession.findById(sessionId)
      .populate('class', 'className classCode students');

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check if session is active
    const now = new Date();
    if (now < session.startTime || now > session.endTime) {
      return res.status(400).json({ message: 'Session is not active' });
    }

    // Check if student is enrolled in the class
    const isEnrolled = session.class.students.some(
      student => student.toString() === req.user.userId
    );

    if (!isEnrolled) {
      return res.status(403).json({ message: 'You are not enrolled in this class' });
    }

    // Check if already checked in
    const existingAttendance = session.attendances.find(
      att => att.student.toString() === req.user.userId
    );

    if (existingAttendance) {
      return res.status(400).json({ message: 'Already checked in' });
    }

    // Get client IP address
    const ipAddress = req.headers['x-forwarded-for'] || 
                      req.connection.remoteAddress || 
                      req.socket.remoteAddress ||
                      req.connection.socket?.remoteAddress;
    
    // Check if IP already used for this session
    const existingIP = session.attendances.find(
      att => att.ipAddress === ipAddress
    );

    if (existingIP) {
      return res.status(400).json({ 
        message: 'IP này đã được sử dụng để điểm danh cho buổi học này',
        detail: 'Mỗi thiết bị chỉ được điểm danh 1 lần'
      });
    }

    // Verify location if GPS required
    if (session.gpsRequired && session.locationCoords) {
      if (!latitude || !longitude) {
        return res.status(400).json({ 
          message: 'Vui lòng bật GPS để điểm danh',
          detail: 'Giảng viên yêu cầu xác thực vị trí'
        });
      }

      const distance = calculateDistance(
        session.locationCoords.latitude,
        session.locationCoords.longitude,
        latitude,
        longitude
      );

      if (distance > session.maxDistance) {
        return res.status(400).json({ 
          message: `Bạn đang ở xa lớp học ${Math.round(distance)}m`,
          detail: `Vui lòng đến gần hơn (bán kính cho phép: ${session.maxDistance}m)`,
          distance: Math.round(distance),
          maxDistance: session.maxDistance
        });
      }
    }

    // Check if face image provided
    if (!faceImage) {
      return res.status(400).json({ 
        message: 'Vui lòng chụp ảnh khuôn mặt để điểm danh',
        detail: 'Ảnh khuôn mặt là bắt buộc để xác thực danh tính'
      });
    }

    // Determine status (late or present)
    const checkInTime = new Date();
    const lateThreshold = new Date(session.startTime.getTime() + 15 * 60000); // 15 minutes
    const status = checkInTime > lateThreshold ? 'late' : 'present';

    // Get user agent
    const userAgent = req.headers['user-agent'] || 'Unknown';

    // Add attendance record
    session.attendances.push({
      student: req.user.userId,
      checkInTime,
      location: { latitude, longitude },
      status,
      faceImage,
      ipAddress,
      userAgent
    });

    await session.save();
    await session.populate('attendances.student', 'fullName studentId');

    // Get the newly added attendance
    const newAttendance = session.attendances[session.attendances.length - 1];

    // Emit real-time event
    const io = req.app.get('io');
    io.emit('attendance-update', {
      sessionId: session._id,
      attendance: newAttendance
    });

    res.json({
      message: 'Checked in successfully',
      attendance: {
        status: newAttendance.status,
        checkInTime: newAttendance.checkInTime,
        student: newAttendance.student
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get attendance sessions for a class
router.get('/class/:classId', auth, async (req, res) => {
  try {
    const sessions = await AttendanceSession.find({ class: req.params.classId })
      .populate('attendances.student', 'fullName studentId')
      .sort({ startTime: -1 });

    res.json(sessions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get specific session details
router.get('/session/:sessionId', auth, async (req, res) => {
  try {
    const session = await AttendanceSession.findById(req.params.sessionId)
      .populate('class', 'className classCode students')
      .populate('attendances.student', 'fullName studentId email')
      .populate('createdBy', 'fullName');

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    res.json(session);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Close/deactivate session
router.put('/session/:sessionId/close', auth, async (req, res) => {
  try {
    const session = await AttendanceSession.findById(req.params.sessionId);

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check authorization
    if (session.createdBy.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    session.isActive = false;
    session.endTime = new Date();
    await session.save();

    res.json({ message: 'Session closed successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update excused status
router.put('/session/:sessionId/excused', auth, async (req, res) => {
  try {
    const { studentId, excused } = req.body;
    const session = await AttendanceSession.findById(req.params.sessionId)
      .populate('class');

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check authorization - only teacher or admin can mark excused
    if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Find or create attendance record for the student
    let attendance = session.attendances.find(
      att => att.student.toString() === studentId
    );

    if (!attendance) {
      // Student didn't check in - create absent record with excused status
      session.attendances.push({
        student: studentId,
        status: 'absent',
        excused: excused
      });
    } else {
      // Update existing attendance
      attendance.excused = excused;
    }

    await session.save();

    res.json({ 
      message: 'Excused status updated successfully',
      excused 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get attendance images for a session (for teacher review)
router.get('/session/:sessionId/images', auth, async (req, res) => {
  try {
    const session = await AttendanceSession.findById(req.params.sessionId)
      .populate('attendances.student', 'fullName studentId')
      .populate('class');

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check authorization - only teacher or admin
    if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Return only necessary data with face images
    const images = session.attendances.map(att => ({
      student: att.student,
      checkInTime: att.checkInTime,
      status: att.status,
      faceImage: att.faceImage,
      location: att.location,
      ipAddress: att.ipAddress
    }));

    res.json({
      sessionName: session.sessionName,
      images
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
