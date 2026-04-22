const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const moment = require('moment');
const AttendanceSession = require('../models/AttendanceSession');
const Class = require('../models/Class');
const User = require('../models/User');

// Get attendance report for a class
router.get('/class/:classId', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const classId = req.params.classId;

    const classData = await Class.findById(classId).populate('students', 'fullName studentId');
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    let query = { class: classId };
    if (startDate && endDate) {
      query.startTime = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const sessions = await AttendanceSession.find(query)
      .populate('attendances.student', 'fullName studentId')
      .sort({ startTime: -1 });

    // Calculate statistics
    const students = classData.students;
    const totalSessions = sessions.length;

    const report = students.map(student => {
      const studentId = student._id.toString();
      let presentCount = 0;
      let lateCount = 0;
      let absentCount = 0;

      sessions.forEach(session => {
        const attendance = session.attendances.find(
          att => att.student._id.toString() === studentId
        );

        if (attendance) {
          if (attendance.status === 'present') presentCount++;
          else if (attendance.status === 'late') lateCount++;
        } else {
          absentCount++;
        }
      });

      // Tính điểm: Bắt đầu từ 10, vắng -1, có phép -0.5
      let score = 10;
      sessions.forEach(session => {
        const attendance = session.attendances.find(
          att => att.student._id.toString() === studentId
        );
        if (!attendance) {
          // Vắng không phép: -1 điểm
          score -= 1;
        } else if (attendance.excused) {
          // Vắng có phép: -0.5 điểm
          score -= 0.5;
        }
      });
      
      // Đảm bảo điểm không âm
      score = Math.max(0, score);
      
      return {
        student: {
          id: student._id,
          fullName: student.fullName,
          studentId: student.studentId
        },
        totalSessions,
        presentCount,
        lateCount,
        absentCount,
        score: score.toFixed(1),
        attendanceRate: totalSessions > 0 
          ? ((presentCount + lateCount) / totalSessions * 100).toFixed(2) 
          : 0
      };
    });

    res.json({
      class: {
        id: classData._id,
        className: classData.className,
        classCode: classData.classCode
      },
      totalSessions,
      totalStudents: students.length,
      report
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student attendance history
router.get('/student/:studentId', auth, async (req, res) => {
  try {
    const studentId = req.params.studentId;

    // Check authorization
    if (req.user.userId !== studentId && req.user.role !== 'teacher' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const classes = await Class.find({ students: studentId })
      .select('className classCode');

    const classIds = classes.map(c => c._id);

    const sessions = await AttendanceSession.find({
      class: { $in: classIds }
    })
    .populate('class', 'className classCode')
    .sort({ startTime: -1 });

    const history = sessions.map(session => {
      const attendance = session.attendances.find(
        att => att.student.toString() === studentId
      );

      return {
        sessionId: session._id,
        sessionName: session.sessionName,
        class: session.class,
        startTime: session.startTime,
        endTime: session.endTime,
        status: attendance ? attendance.status : 'absent',
        checkInTime: attendance ? attendance.checkInTime : null
      };
    });

    res.json(history);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dashboard statistics
router.get('/dashboard', auth, async (req, res) => {
  try {
    let stats = {};

    if (req.user.role === 'teacher') {
      // Teacher dashboard
      const classes = await Class.find({ teacher: req.user.userId });
      const classIds = classes.map(c => c._id);

      const totalClasses = classes.length;
      const totalStudents = classes.reduce((sum, c) => sum + c.students.length, 0);

      const sessions = await AttendanceSession.find({
        class: { $in: classIds }
      });

      const totalSessions = sessions.length;
      const activeSessions = sessions.filter(s => s.isActive).length;

      // Today's sessions
      const todayStart = moment().startOf('day').toDate();
      const todayEnd = moment().endOf('day').toDate();
      const todaySessions = await AttendanceSession.find({
        class: { $in: classIds },
        startTime: { $gte: todayStart, $lte: todayEnd }
      });

      stats = {
        totalClasses,
        totalStudents,
        totalSessions,
        activeSessions,
        todaySessions: todaySessions.length
      };

    } else if (req.user.role === 'student') {
      // Student dashboard
      const classes = await Class.find({ students: req.user.userId });
      const classIds = classes.map(c => c._id);

      const sessions = await AttendanceSession.find({
        class: { $in: classIds }
      });

      let presentCount = 0;
      let lateCount = 0;
      let absentCount = 0;

      sessions.forEach(session => {
        const attendance = session.attendances.find(
          att => att.student.toString() === req.user.userId
        );

        if (attendance) {
          if (attendance.status === 'present') presentCount++;
          else if (attendance.status === 'late') lateCount++;
        } else if (session.endTime < new Date()) {
          absentCount++;
        }
      });

      const totalSessions = sessions.filter(s => s.endTime < new Date()).length;
      const attendanceRate = totalSessions > 0 
        ? ((presentCount + lateCount) / totalSessions * 100).toFixed(2) 
        : 0;

      stats = {
        totalClasses: classes.length,
        totalSessions,
        presentCount,
        lateCount,
        absentCount,
        attendanceRate
      };
    }

    res.json(stats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
