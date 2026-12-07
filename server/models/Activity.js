import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true
    },
    action: {
      type: String,
      required: [true, 'Activity action title is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Activity description is required'],
      trim: true
    }
  },
  {
    timestamps: true
  }
);

activitySchema.index({ createdAt: -1 });

export const Activity = mongoose.model('Activity', activitySchema);
