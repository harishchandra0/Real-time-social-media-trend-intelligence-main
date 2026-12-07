import mongoose from 'mongoose';

const predictionSchema = new mongoose.Schema(
  {
    trend: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trend',
      required: [true, 'Associated trend reference is required'],
      index: true
    },
    forecastPeriod: {
      type: Number,
      required: [true, 'Forecast period in days is required'],
      enum: [1, 7, 14, 30],
      default: 7
    },
    predictedGrowth: {
      type: String,
      required: [true, 'Predicted growth rate is required']
    },
    predictionStatus: {
      type: String,
      enum: ['Increasing', 'Viral', 'Stable', 'Decreasing'],
      default: 'Increasing',
      index: true
    },
    forecastData: [
      {
        day: { type: String, required: true },
        posts: { type: Number, required: true },
        forecast: { type: Number, required: true }
      }
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true
    }
  },
  {
    timestamps: true
  }
);

predictionSchema.index({ trend: 1, createdAt: -1 });

export const Prediction = mongoose.model('Prediction', predictionSchema);
