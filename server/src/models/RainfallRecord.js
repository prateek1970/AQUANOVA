import mongoose from 'mongoose';

const rainfallRecordSchema = new mongoose.Schema(
  {
    locationName: { type: String, default: 'Unspecified Location' },
    year: { type: Number, required: true },
    sourceType: {
      type: String,
      enum: ['user-entered', 'imported', 'sample-demo'],
      default: 'user-entered',
    },
    monthlyRainfall: {
      Jan: { type: Number, required: true },
      Feb: { type: Number, required: true },
      Mar: { type: Number, required: true },
      Apr: { type: Number, required: true },
      May: { type: Number, required: true },
      Jun: { type: Number, required: true },
      Jul: { type: Number, required: true },
      Aug: { type: Number, required: true },
      Sep: { type: Number, required: true },
      Oct: { type: Number, required: true },
      Nov: { type: Number, required: true },
      Dec: { type: Number, required: true },
    },
    totalAnnualMm: { type: Number, required: true },
    averageMonthlyMm: { type: Number, required: true },
  },
  { timestamps: true }
);

export const RainfallRecord =
  mongoose.models.RainfallRecord ||
  mongoose.model('RainfallRecord', rainfallRecordSchema);
