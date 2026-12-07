import mongoose from 'mongoose';

const NewsSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    summary: { type: String, required: true },
    content: { type: String, default: '' },
    category: { type: String, default: 'জাতীয়' },
    image: { type: String, default: '' },
    isBreaking: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  }
);

export default mongoose.models.News || mongoose.model('News', NewsSchema);