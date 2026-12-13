const mongoose = require('mongoose');
const { Schema } = mongoose;

const milestoneSchema = new Schema({
    tier: { 
        type: Number, 
        enum: [1, 2, 3, 4, 5, 6, 7], 
        required: true 
    }, // Tier options from 1 to 7
    target: { 
        type: Number, 
        required: true 
    }, // e.g., 5 games, 10 games, etc.
    
    // Reward types (includes Coins, Event Tickets, 4 Vouchers, and 4 Power-ups)
    rewardType: { 
        type: String, 
        enum: [
            'coins', 
            'eventTickets', 
            'sparkVoucher', 
            'ignitionVoucher', 
            'wildfireVoucher', 
            'supernovaVoucher', 
            'doubleXp', 
            'shield', 
            'timeExtension', 
            'hintBooster'
        ], 
        required: true 
    },
    rewardValue: { 
        type: Number, 
        required: true 
    } // e.g., 100 coins, 2 vouchers/power-ups quantity
});

const achievementSchema = new Schema({
    key: {
        type: String,
        required: true,
        unique: true,
        index: true,
        enum: [
            'gamesWon', 
            'tournamentsWon', 
            'currentStreak', 
            'guildMember', 
            'problemsSolved', 
            'powerupsBought', 
            'coinsCollected'
        ] // Key restricted to specific allowed identifiers
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    image: { 
        type: String, 
        required: true 
    }, // Achievement specific badge/image URL moved here

    category: {
        type: String,
        enum: ["games", "tournament", "streak", "social", "coding", "shop", "economy", "special"],
        default: "games",
    },
    milestones: [milestoneSchema],
    isActive: {
        type: Boolean,
        default: true,
    },
    order: {
        type: Number,
        default: 0,
    }
}, { timestamps: true });

const Achievement = mongoose.model("Achievement", achievementSchema);

module.exports = Achievement;