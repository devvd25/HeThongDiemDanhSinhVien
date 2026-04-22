const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Class = require('../models/Class');
const User = require('../models/User');

// Get all classes (for teachers/admins)
router.get('/', auth, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'teacher') {
      query.teacher = req.user.userId;
    }
    
    const classes = await Class.find(query)
      .populate('teacher', 'fullName email')
      .populate('students', 'fullName studentId email')
      .sort({ createdAt: -1 });
    
    res.json(classes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get classes for student
router.get('/my-classes', auth, async (req, res) => {
  try {
    const classes = await Class.find({ students: req.user.userId })
      .populate('teacher', 'fullName email')
      .sort({ createdAt: -1 });
    
    res.json(classes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create class
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { className, classCode, schedule, semester, year, description } = req.body;

    // Check if class code exists
    const existingClass = await Class.findOne({ classCode });
    if (existingClass) {
      return res.status(400).json({ message: 'Class code already exists' });
    }

    const newClass = new Class({
      className,
      classCode,
      teacher: req.user.userId,
      schedule,
      semester,
      year,
      description
    });

    await newClass.save();
    await newClass.populate('teacher', 'fullName email');

    res.status(201).json(newClass);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add students to class
router.post('/:id/students', auth, async (req, res) => {
  try {
    const { studentIds } = req.body;
    const classData = await Class.findById(req.params.id);

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check authorization
    if (classData.teacher.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    classData.students = [...new Set([...classData.students, ...studentIds])];
    await classData.save();
    await classData.populate('students', 'fullName studentId email');

    res.json(classData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get class details
router.get('/:id', auth, async (req, res) => {
  try {
    const classData = await Class.findById(req.params.id)
      .populate('teacher', 'fullName email')
      .populate('students', 'fullName studentId email');

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    res.json(classData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update class
router.put('/:id', auth, async (req, res) => {
  try {
    const classData = await Class.findById(req.params.id);

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    if (classData.teacher.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { className, schedule, semester, year, description } = req.body;

    if (className) classData.className = className;
    if (schedule) classData.schedule = schedule;
    if (semester) classData.semester = semester;
    if (year) classData.year = year;
    if (description) classData.description = description;

    await classData.save();
    await classData.populate('teacher', 'fullName email');
    await classData.populate('students', 'fullName studentId email');

    res.json(classData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete class
router.delete('/:id', auth, async (req, res) => {
  try {
    const classData = await Class.findById(req.params.id);

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    if (classData.teacher.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Class.findByIdAndDelete(req.params.id);
    res.json({ message: 'Class deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove student from class
router.delete('/:id/students/:studentId', auth, async (req, res) => {
  try {
    const classData = await Class.findById(req.params.id);

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check authorization
    if (classData.teacher.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Remove student from array
    classData.students = classData.students.filter(
      student => student.toString() !== req.params.studentId
    );

    await classData.save();
    res.json({ message: 'Student removed successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
