import mongoose from 'mongoose';

const storageEstimateSchema = new mongoose.Schema(
  {
    householdType: { type: String, default: 'Individual house' },
    people: { type: Number, required: true },
    dailyDemandPerPersonL: { type: Number, required: true },
    additionalDailyDemandL: { type: Number, default: 0 },
    storageDays: { type: Number, required: true },
    dailyHouseholdDemandL: { type: Number, required: true },
    totalStorageDemandL: { type: Number, required: true },
    totalStorageDemandKl: { type: Number, required: true },
  },
  { timestamps: true }
);

export const StorageEstimate =
  mongoose.models.StorageEstimate ||
  mongoose.model('StorageEstimate', storageEstimateSchema);
