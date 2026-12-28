import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    respondentCategory: {
      type: String,
      enum: ['Student', 'Household', 'Working Professional', 'Other'],
      required: true,
    },
    locality: { type: String, default: '' },
    buildingType: {
      type: String,
      enum: ['Individual House', 'Apartment', 'College', 'Office', 'Other'],
      required: true,
    },
    answers: {
      q1Familiar: { type: String, required: true },
      q2HasSystem: { type: String, required: true },
      q3MainSource: { type: String, required: true },
      q4AwareBenefits: { type: String, required: true },
      q5Shortages: { type: String, required: true },
      q6ConsiderInstall: { type: String, required: true },
      q7BiggestConcern: { type: String, required: true },
      q8JoinCampaign: { type: String, required: true },
      q9Importance: { type: String, required: true },
    },
    suggestions: { type: String, default: '' },
    consentGiven: { type: Boolean, required: true },
  },
  { timestamps: true }
);

export const Feedback =
  mongoose.models.Feedback || mongoose.model('Feedback', feedbackSchema);
