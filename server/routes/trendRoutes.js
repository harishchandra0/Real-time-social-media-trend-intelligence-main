import express from 'express';
import { getTrends, createTrend, logSearchQuery, updateTrendStatus, deleteTrend } from '../controllers/trendController.js';

const router = express.Router();

router.get('/', getTrends);
router.post('/', createTrend);
router.post('/search-log', logSearchQuery);
router.patch('/:id/status', updateTrendStatus);
router.delete('/:id', deleteTrend);

export default router;
