import mongoose from 'mongoose';

const trendTrainingSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    hashtag: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true
    },
    frequency: {
      type: Number,
      default: 0
    },
    likes: {
      type: Number,
      default: 0
    },
    comments: {
      type: Number,
      default: 0
    },
    shares: {
      type: Number,
      default: 0
    },
    views: {
      type: Number,
      default: 0
    },
    positiveRatio: {
      type: Number,
      default: 0
    },
    negativeRatio: {
      type: Number,
      default: 0
    },
    neutralRatio: {
      type: Number,
      default: 0
    },
    previousFrequency: {
      type: Number,
      default: 0
    },
    growthRate: {
      type: Number,
      default: 0
    },
    targetLabel: {
      type: Number,
      default: 0,
      index: true
    },
    date: {
      type: String,
      required: true,
      index: true
    },
    dataSource: {
      type: String,
      default: 'synthetic',
      trim: true
    }
  },
  {
    timestamps: true
  }
);

trendTrainingSchema.index({ hashtag: 1, date: 1, platform: 1 });

export const TrendTraining = mongoose.model('TrendTraining', trendTrainingSchema);
