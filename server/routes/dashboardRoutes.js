import express from 'express';
import { getDashboardStats, getSentimentAnalytics } from '../controllers/dashboardController.js';

const router = express.Router();

router.get('/', getDashboardStats);
router.get('/sentiment', getSentimentAnalytics);

export default router;
