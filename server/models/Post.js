import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, 'Post content text is required'],
      trim: true
    },
    hashtags: [
      {
        type: String,
        trim: true,
        lowercase: true,
        index: true
      }
    ],
    likes: {
      type: Number,
      default: 0,
      min: [0, 'Likes cannot be negative']
    },
    comments: {
      type: Number,
      default: 0,
      min: [0, 'Comments cannot be negative']
    },
    shares: {
      type: Number,
      default: 0,
      min: [0, 'Shares cannot be negative']
    },
    views: {
      type: Number,
      default: 0,
      min: [0, 'Views cannot be negative']
    },
    postId: {
      type: Number,
      index: true
    },
    platform: {
      type: String,
      default: 'Twitter / X',
      trim: true,
      index: true
    },
    dataSource: {
      type: String,
      default: 'csv',
      trim: true
    },
    sentiment: {
      type: String,
      enum: ['Positive', 'Negative', 'Neutral'],
      default: 'Neutral',
      index: true
    },
    sentimentConfidence: {
      type: Number,
      default: 0.85
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true
    }
  },
  {
    timestamps: true
  }
);

postSchema.index({ hashtags: 1, sentiment: 1, createdAt: -1 });
postSchema.index({ createdAt: -1 });

export const Post = mongoose.model('Post', postSchema);
