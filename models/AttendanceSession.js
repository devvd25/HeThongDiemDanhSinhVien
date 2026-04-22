const mongoose = require('mongoose');

const attendanceSessionSchema = new mongoose.Schema({
  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    required: true
  },
  sessionName: {
    type: String,
    required: true
  },
  qrCode: {
    type: String,
    required: true,
    unique: true
  },
  qrCodeImage: {
    type: String
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  locationCoords: {
    latitude: Number,
    longitude: Number
  },
  maxDistance: {
    type: Number,
    default: 100 // meters
  },
  gpsRequired: {
    type: Boolean,
    default: true  // Bắt buộc GPS mặc định
  },
  isActive: {
    type: Boolean,
    default: true
  },
  attendances: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    checkInTime: Date,
    location: {
      latitude: Number,
      longitude: Number
    },
    status: {
      type: String,
      enum: ['present', 'late', 'absent'],
      default: 'present'
    },
    excused: {
      type: Boolean,
      default: false
    },
    faceImage: {
      type: String  // Base64 image hoặc URL
    },
    ipAddress: {
      type: String  // IP của sinh viên
    },
    userAgent: {
      type: String  // Browser/device info
    }
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('AttendanceSession', attendanceSessionSchema);
