import mongoose from 'mongoose';

// Disable command buffering so queries fail/fallback instantly (0ms) instead of buffering
mongoose.set('bufferCommands', false);

let dbConnected = false;

export const connectDB = async () => {
  const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/coffee_panda_cafe';
  
  // Non-blocking asynchronous connection attempt
  mongoose
    .connect(connStr, { serverSelectionTimeoutMS: 1000 })
    .then((conn) => {
      console.log(`[MongoDB] Connected: ${conn.connection.host}`);
      dbConnected = true;
    })
    .catch((err) => {
      console.warn(`[MongoDB Warning] Running in fast memory fallback mode (${err.message}).`);
      dbConnected = false;
    });

  return false;
};

export const isDbConnected = () => dbConnected && mongoose.connection.readyState === 1;
