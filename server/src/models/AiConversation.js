import mongoose from 'mongoose';

const aiConversationSchema = new mongoose.Schema(
  {
    sessionId: { type: String, default: 'anonymous' },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

export const AiConversation =
  mongoose.models.AiConversation ||
  mongoose.model('AiConversation', aiConversationSchema);
