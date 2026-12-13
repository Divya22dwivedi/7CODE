// models/Action.js
const mongoose = require('mongoose');

const ActionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  color: { type: String, default: "#22c55e" },
  glow: { type: String, default: "rgba(34,197,94,0.9)" },
  actionType: { 
    type: String, 
    enum: ['NAVIGATE', 'OVERLAY'], 
    required: true 
  },
  isActive: { type: Boolean, default: true },
  payload: { type: String, required: true }, // e.g., "PLAY_1V1" or "MINIGAME"
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Action', ActionSchema);

