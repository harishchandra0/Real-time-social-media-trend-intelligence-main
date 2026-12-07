import mongoose from 'mongoose';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import datasetRoutes from './routes/datasetRoutes.js';
import trendRoutes from './routes/trendRoutes.js';
import predictionRoutes from './routes/predictionRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import legacyApiRoutes from './routes/apiRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB (initial connect on boot; serverless middleware also awaits per request)
connectDB();

// CORS Configuration
app.use(
  cors({
    origin: true,
    credentials: true
  })
);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Ensure MongoDB is connected on Vercel Serverless cold starts before handling /api routes
app.use('/api', async (req, res, next) => {
  await connectDB();
  next();
});

// Serve Uploaded Files Statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Root API Info Route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Social Trend Predictor API is live',
    health: '/api/health',
    trends: '/api/trends?page=1&limit=50'
  });
});

// Health Check API Endpoint
app.get('/api/health', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.json({
    success: true,
    message: 'Social Trend Predictor API is running',
    dbConnected: isConnected,
    dbName: isConnected ? mongoose.connection.name : null,
    dbHost: isConnected ? mongoose.connection.host : null
  });
});

// Modular Enterprise API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/datasets', datasetRoutes);
app.use('/api/trends', trendRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);

// Legacy Combined Compatibility Route
app.use('/api', legacyApiRoutes);

// Centralized Error Handling Middleware
app.use(errorHandler);

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚀 Social Trend Predictor API Server running on port ${PORT}`);
    console.log(`🟢 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`=======================================================`);
  });
}

export default app;
