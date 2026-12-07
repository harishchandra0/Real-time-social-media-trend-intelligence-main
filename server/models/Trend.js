import mongoose from 'mongoose';

const trendSchema = new mongoose.Schema(
  {
    trendName: {
      type: String,
      required: [true, 'Trend name is required'],
      trim: true
    },
    hashtag: {
      type: String,
      required: [true, 'Hashtag is required'],
      unique: true,
      trim: true,
      lowercase: true,
      index: true
    },
    rank: {
      type: Number,
      default: 0,
      index: true
    },
    category: {
      type: String,
      default: 'General',
      trim: true,
      index: true
    },
    totalPosts: {
      type: Number,
      default: 0,
      min: [0, 'Total posts cannot be negative']
    },
    engagement: {
      type: Number,
      default: 0
    },
    growthVelocity: {
      type: Number,
      default: 0,
      index: true
    },
    growthRate: {
      type: String,
      default: '+0%'
    },
    trendStatus: {
      type: String,
      enum: ['Increasing', 'Highly Trending', 'Stable', 'Declining'],
      default: 'Increasing',
      index: true
    }
  },
  {
    timestamps: true
  }
);

trendSchema.index({ hashtag: 1, trendStatus: 1 });

export const Trend = mongoose.model('Trend', trendSchema);
