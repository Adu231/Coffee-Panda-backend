import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { connectDB, isDbConnected } from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import offerRoutes from './routes/offerRoutes.js';
import settingRoutes from './routes/settingRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares & CORS setup
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  const dbStatus = isDbConnected();
  res.status(dbStatus ? 200 : 503).json({
    success: dbStatus,
    status: dbStatus ? 'ONLINE' : 'DATABASE_OFFLINE',
    mongoDbConnected: dbStatus,
    service: 'Coffee Panda Cafe REST API Server',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/settings', settingRoutes);

// Global 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route '${req.originalUrl}' not found.` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Global Error Handler]', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Start Server strictly AFTER MongoDB connects
const startServer = async () => {
  console.log(`[Server] Initializing Coffee Panda Backend Services...`);
  await connectDB();

  app.listen(PORT, () => {
    console.log(`🚀 Coffee Panda Backend Server listening on port ${PORT}`);
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`⚡ Health check: http://localhost:${PORT}/api/health`);
  });
};

startServer();
