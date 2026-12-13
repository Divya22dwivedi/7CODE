const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    
    // IMAGE FIELDS
    nameImage: { type: String, default: null },
    bgImage: { type: String, default: null },
    matchMakingImage: { type: String, default: null },
    emblemIcon: { type: String, default: null },
          
    // EXISTING FIELDS
    prize: { type: Number, required: true },
    entryFee: { type: Number, required: true },
    levelRequired: { type: Number, default: 1 },
    bg: { type: String, default: "#d11727" },
    isActive: { type: Boolean, default: true },
    type: {     
        type: String,  
        required: true, 
        enum: ['battle', 'tournament', 'Avatar', 'puzzle', 'friend', 'webDevelopment', 'event']
    },
    totalBundles: {
      type: Number,
      default: 0,
      min: 0,
    },

    // EMBLEM UNLOCK REQUIREMENT
    winsRequiredForEmblem: {
      type: Number,
      default: 1,
      min: 0
    },

    // RULES
    rules: {
      winning: {
        description: { type: String, default: '' },
        pointsOrScore: { type: Number, default: 0 }
      },
      losing: {
        description: { type: String, default: '' },
        penalty: { type: Number, default: 0 }
      }
    },

    // RULE TYPE
    ruleType: {
      type: String,
      required: true,
      enum: ['standard', 'negative_marking', 'time_attack', 'survival'],
      default: 'standard'
    },

    // PREREQUISITES
    prerequisites: {
        topics: [{ type: String, trim: true }], // e.g., ["HTML", "CSS Flexbox", "JavaScript ES6"]
        minMatchesPlayed: { type: Number, default: 0 },
        minMatchesWon: { type: Number, default: 0 },
        minTournamentsWon: { type: Number, default: 0 },
        requiredEmblems: [{ type: String }],
        requiredTrophies: [{ type: String }],
        requiredRank: [{ type: String }],
        customConditions: [{ type: String }]
    }

}, { timestamps: true });

// Helper to check if assets exist
RoomSchema.methods.hasAsset = function(assetField) {
    return !!this[assetField];
};  

module.exports = mongoose.model('Room', RoomSchema);