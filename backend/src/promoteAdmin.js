import 'dotenv/config';
import mongoose from 'mongoose';

import connectDB from './config/db.js';
import User from './models/User.js';

const promoteAdmin = async () => {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('Usage: node src/promoteAdmin.js <registered-admin-email>');
    process.exitCode = 1;
    return;
  }
  try {
    await connectDB();
    const user = await User.findOneAndUpdate(
      { email },
      { role: 'admin' },
      { returnDocument: 'after' }
    );

    if (!user) {
      console.error('No registered account matched that email.');
      process.exitCode = 1;
    } else {
      console.log('Admin role assigned successfully!');
      console.log('Role:', user.role);
    }

  } catch (error) {
    console.error('Unable to promote admin:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

promoteAdmin();
