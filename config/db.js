import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'node:dns';

// Ensure Google & Cloudflare DNS resolution for MongoDB Atlas SRV records on Windows
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (_) {}

dotenv.config();

export const connectDB = async () => {
  const connStr = process.env.MONGODB_URI;

  if (!connStr) {
    console.error(`❌ [MongoDB Fatal Error] MONGODB_URI environment variable is NOT set in backend/.env.`);
    console.error(`Please set MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/coffee_panda_db in backend/.env`);
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(connStr, {
      serverSelectionTimeoutMS: 8000,
    });

    const maskedHost = conn.connection.host.replace(/(^[^.]+)/, '***');
    console.log(`=================================================`);
    console.log(`🍃 [MongoDB Connection] Status: CONNECTED`);
    console.log(`📡 Host: ${maskedHost}`);
    console.log(`📁 Database: ${conn.connection.name}`);
    console.log(`=================================================`);
    return conn;
  } catch (error) {
    console.error(`❌ [MongoDB Connection Error] Failed to connect to MongoDB Atlas:`);
    console.error(`Error: ${error.message}`);
    console.error(`Please verify your Atlas Cluster URI, Database Username, Password, and Network Access IP Whitelist.`);
    process.exit(1);
  }
};

export const isDbConnected = () => mongoose.connection.readyState === 1;
