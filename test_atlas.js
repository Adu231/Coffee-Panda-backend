import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { User } from './models/User.js';

async function testAtlas() {
  try {
    console.log('[Test] Connecting to MongoDB Atlas:', process.env.MONGODB_URI);
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('[Test] Connected to Database:', mongoose.connection.name);

    // Query collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('[Test] Existing Collections in Atlas:', collections.map(c => c.name));

    // Count users
    const userCount = await User.countDocuments();
    console.log('[Test] Total Users in MongoDB Atlas:', userCount);

    const users = await User.find().select('name email role createdAt');
    console.log('[Test] Stored Users in MongoDB Atlas:', users);

    process.exit(0);
  } catch (err) {
    console.error('[Test Error]:', err);
    process.exit(1);
  }
}

testAtlas();
