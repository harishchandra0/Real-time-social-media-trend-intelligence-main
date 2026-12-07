import mongoose from 'mongoose';

const datasetSchema = new mongoose.Schema(
  {
    datasetName: {
      type: String,
      required: [true, 'Dataset name is required'],
      trim: true
    },
    fileName: {
      type: String,
      required: [true, 'CSV File name is required'],
      trim: true
    },
    totalRecords: {
      type: Number,
      required: [true, 'Total records count is required'],
      min: [0, 'Total records cannot be negative']
    },
    status: {
      type: String,
      enum: ['Processing', 'Indexed', 'Failed'],
      default: 'Indexed',
      index: true
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

datasetSchema.index({ fileName: 1, status: 1 });

export const Dataset = mongoose.model('Dataset', datasetSchema);
