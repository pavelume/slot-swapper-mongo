const mongoose = require('mongoose');

const SwapRequestSchema = new mongoose.Schema({
  mySlot: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  theirSlot: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['PENDING','ACCEPTED','REJECTED','CANCELLED'], default: 'PENDING' }
}, { timestamps: true });

module.exports = mongoose.model('SwapRequest', SwapRequestSchema);
