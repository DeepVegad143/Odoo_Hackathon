#!/usr/bin/env node
/**
 * MongoDB Seed Script for DayFlow HRMS
 * Creates initial HR user for testing
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB');
  } catch (error) {
    console.error('✗ MongoDB connection error:', error);
    process.exit(1);
  }
};

const UserSchema = new mongoose.Schema({
  userId: String,
  password: String,
  firstName: String,
  lastName: String,
  email: String,
  role: String,
  status: String,
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);

const seedHRUser = async () => {
  try {
    // Check if HR user already exists
    const existingHR = await User.findOne({ userId: 'HR_1023_DAYFLOW' });
    
    if (existingHR) {
      console.log('ℹ HR user already exists');
    } else {
      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);

      // Create HR user
      const hrUser = new User({
        userId: 'HR_1023_DAYFLOW',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'HR',
        email: 'admin@dayflow.com',
        role: 'HR',
        status: 'ACTIVE'
      });

      await hrUser.save();
      
      console.log('✓ HR user created successfully');
      console.log('\n=== HR Login Credentials ===');
      console.log('User ID: HR_1023_DAYFLOW');
      console.log('Password: admin123');
      console.log('===========================\n');
    }

  } catch (error) {
    console.error('✗ Error seeding HR user:', error);
  }
};

const seedEmployeeUser = async () => {
  try {
    // Check if Employee user already exists
    const existingEmployee = await User.findOne({ userId: 'EM_E001' });
    
    if (existingEmployee) {
      console.log('ℹ Employee user already exists');
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('em@2026', salt);

    // Create Employee user
    const employeeUser = new User({
      userId: 'EM_E001',
      password: hashedPassword,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@dayflow.com',
      role: 'EMPLOYEE',
      status: 'ACTIVE'
    });

    await employeeUser.save();
    
    console.log('✓ Employee user created successfully');
    console.log('\n=== Employee Login Credentials ===');
    console.log('User ID: EM_E001');
    console.log('Password: em@2026');
    console.log('===================================\n');

  } catch (error) {
    console.error('✗ Error seeding Employee user:', error);
  }
};

const run = async () => {
  console.log('\n🌱 DayFlow HRMS Database Seeder\n');
  
  await connectDB();
  await seedHRUser();
  await seedEmployeeUser();
  
  console.log('✓ Seeding completed\n');
  process.exit(0);
};

run();
