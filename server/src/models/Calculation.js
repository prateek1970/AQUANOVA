import mongoose from 'mongoose';

const calculationSchema = new mongoose.Schema(
  {
    roofLength: { type: Number, default: null },
    roofWidth: { type: Number, default: null },
    roofArea: { type: Number, required: true },
    rainfallMm: { type: Number, required: true },
    rainfallPeriod: { type: String, required: true },
    roofMaterial: { type: String, required: true },
    runoffCoefficient: { type: Number, required: true },
    harvestedLiters: { type: Number, required: true },
    kilolitres: { type: Number, required: true },
  },
  { timestamps: true }
);

export const Calculation =
  mongoose.models.Calculation || mongoose.model('Calculation', calculationSchema);
