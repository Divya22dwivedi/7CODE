const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  guildId: { 
    type: String, 
    required: true, 
    index: true 
  },  
  senderId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'user', 
    required: true 
  }, 
  senderName: { 
    type: String, 
    required: true 
  }, 
  // --- ADDED FOR USERPROFILE SYNC ---
  senderAvatar: { 
    type: String, 
    default: "https://via.placeholder.com/100" 
  },
  senderLevel: { 
    type: Number, 
    default: 1 
  },
  // ----------------------------------
  senderRank: { 
    type: String, 
    default: 'Member' 
  },
  text: { 
    type: String, 
    required: true 
  },
  type: { 
    type: String, 
    enum: ['text', 'sticker', 'system'], 
    default: 'text' 
  }, 
  reactions: [
    {
      emoji: { type: String },
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
      userName: { type: String }
    }
  ],
  timestamp: { 
    type: Date, 
    default: Date.now 
  }
});

MessageSchema.index({ guildId: 1, timestamp: -1 });

module.exports = mongoose.model('Message', MessageSchema);