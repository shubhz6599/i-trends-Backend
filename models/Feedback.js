const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  }, { timestamps: true });

feedbackSchema.index({ userId: 1, createdAt: -1 });
  
module.exports = mongoose.model("Feedback", feedbackSchema);
