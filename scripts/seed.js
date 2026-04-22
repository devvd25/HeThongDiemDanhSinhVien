/**
 * Script khởi tạo dữ liệu demo cho hệ thống
 * Chạy: node scripts/seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Class = require('../models/Class');

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Class.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users
    const salt = await bcrypt.genSalt(10);
    
    // Admin
    const admin = await User.create({
      username: 'admin',
      email: 'admin@example.com',
      password: await bcrypt.hash('admin123', salt),
      fullName: 'Quản trị viên',
      role: 'admin'
    });
    console.log('✅ Created admin account');

    // Teacher
    const teacher1 = await User.create({
      username: 'teacher1',
      email: 'teacher1@example.com',
      password: await bcrypt.hash('teacher123', salt),
      fullName: 'Nguyễn Văn A',
      role: 'teacher'
    });
    console.log('✅ Created teacher account');

    // Students
    const students = [];
    for (let i = 1; i <= 10; i++) {
      const student = await User.create({
        username: `student${i}`,
        email: `student${i}@example.com`,
        password: await bcrypt.hash('student123', salt),
        fullName: `Sinh viên ${i}`,
        role: 'student',
        studentId: `SV${String(i).padStart(4, '0')}`
      });
      students.push(student);
    }
    console.log('✅ Created 10 student accounts');

    // Create classes
    const class1 = await Class.create({
      className: 'Lập trình Web',
      classCode: 'CS301',
      teacher: teacher1._id,
      students: students.slice(0, 5).map(s => s._id),
      schedule: [
        { day: 'Thứ 2', startTime: '07:30', endTime: '09:30', room: 'A101' },
        { day: 'Thứ 4', startTime: '13:00', endTime: '15:00', room: 'A101' }
      ],
      semester: 'HK1',
      year: 2024,
      description: 'Lớp học lập trình Web với HTML, CSS, JavaScript'
    });

    const class2 = await Class.create({
      className: 'Cơ sở dữ liệu',
      classCode: 'CS302',
      teacher: teacher1._id,
      students: students.slice(5, 10).map(s => s._id),
      schedule: [
        { day: 'Thứ 3', startTime: '07:30', endTime: '09:30', room: 'B201' },
        { day: 'Thứ 5', startTime: '13:00', endTime: '15:00', room: 'B201' }
      ],
      semester: 'HK1',
      year: 2024,
      description: 'Lớp học cơ sở dữ liệu SQL và NoSQL'
    });
    console.log('✅ Created 2 classes');

    console.log('\n📋 DEMO ACCOUNTS:');
    console.log('==========================================');
    console.log('Admin:');
    console.log('  Username: admin');
    console.log('  Password: admin123');
    console.log('\nTeacher:');
    console.log('  Username: teacher1');
    console.log('  Password: teacher123');
    console.log('\nStudents:');
    console.log('  Username: student1 - student10');
    console.log('  Password: student123');
    console.log('==========================================\n');

    console.log('✅ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
