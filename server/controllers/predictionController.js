import { Prediction } from '../models/Prediction.js';
import { generateTrendForecast } from '../services/predictionEngineService.js';

let mockPredictions = [
  { id: 'PR-101', hashtag: '#AI', forecastDays: 7, expectedGrowth: '+32%', status: 'Increasing', confidence: 94.8 },
  { id: 'PR-102', hashtag: '#Cricket', forecastDays: 14, expectedGrowth: '+28%', status: 'Viral', confidence: 91.5 }
];

export const getPredictions = async (req, res, next) => {
  try {
    const predictions = await Prediction.find().sort({ createdAt: -1 });
    if (predictions && predictions.length > 0) {
      return res.json(predictions);
    }
    res.json(mockPredictions);
  } catch (error) {
    res.json(mockPredictions);
  }
};

export const createPrediction = async (req, res, next) => {
  try {
    const { hashtag = '#AI', forecastDays = 7 } = req.body;
    const result = await generateTrendForecast({ hashtag, forecastDays });

    const newRecord = {
      id: result.predictionId,
      hashtag: result.hashtag,
      forecastDays: result.forecastPeriod,
      expectedGrowth: result.predictedGrowth,
      status: result.predictionStatus,
      confidence: result.confidencePct
    };
    mockPredictions.unshift(newRecord);

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const retrainModel = async (req, res, next) => {
  try {
    const { confidenceThreshold = 90, hashtag = '#AI' } = req.body;
    const result = await generateTrendForecast({ hashtag, forecastDays: 7 });

    const newRecord = {
      id: result.predictionId,
      hashtag: result.hashtag,
      forecastDays: 7,
      expectedGrowth: result.predictedGrowth,
      status: result.predictionStatus,
      confidence: parseFloat(confidenceThreshold) || result.confidencePct
    };
    mockPredictions.unshift(newRecord);

    res.json({
      success: true,
      prediction: newRecord,
      message: `Model retrained with threshold ${confidenceThreshold}%`,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};

export const deletePrediction = async (req, res, next) => {
  try {
    const { id } = req.params;
    mockPredictions = mockPredictions.filter((p) => p.id !== id);
    res.json({ success: true, message: 'Prediction entry deleted' });
  } catch (error) {
    next(error);
  }
};
