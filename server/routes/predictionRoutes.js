import express from 'express';
import { getPredictions, createPrediction, retrainModel, deletePrediction } from '../controllers/predictionController.js';

const router = express.Router();

router.get('/', getPredictions);
router.post('/', createPrediction);
router.post('/retrain', retrainModel);
router.delete('/:id', deletePrediction);

export default router;
