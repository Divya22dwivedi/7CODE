const mongoose = require('mongoose');

const shopItemSchema = new mongoose.Schema({
    // 5 Main Shop Categories
    category: {
        type: String,
        required: true,
        enum: ['coin', 'voucher', 'eventTicket', 'powerUp', 'bundle'],
        index: true
    },
    
    tag: { 
        type: String, 
        enum: ['', 'BEST DEAL', 'POPULAR', 'LIMITED', 'SPECIAL', 'FREE'], 
        default: '' 
    },

    // Pricing Structure
    price: {
        amount: { type: Number, required: true, min: 0 },
        currency: { 
            type: String, 
            enum: ['INR', 'USD'], 
            default: 'INR' 
        }
    },

    // Quantity or Base/Bonus display values for Coins/Vouchers/Tickets
    baseAmount: { type: String, default: '0' }, 
    bonusAmount: { type: String, default: '0' },
    totalAmount: { type: String, default: '0' },
    quantity: { type: Number, default: 0, min: 0 },
    
    // Strict Enums for Sub-types across all 4 Vouchers, Power-ups, and Tickets
    subType: { 
        type: String, 
        enum: [
            'none',
            // 4 Vouchers
            'spark', 'ignition', 'wildfire', 'supernova',
            // 4 Power-ups
            'doubleXp', 'shield', 'timeExtension', 'hintBooster',
            // Event Ticket
            'eventTicket',
            // Coin
            'coin'
        ],
        default: 'none'
    },

    // Visual assets
    imageUrl: { type: String, default: '' },
    isFree: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },

    // Bundle Shop Contents (Mixing items using strict sub-types configuration)
    bundleContents: {
        coins: { type: Number, default: 0, min: 0 },
        eventTickets: { type: Number, default: 0, min: 0 },
        vouchers: {
            spark: { type: Number, default: 0, min: 0 },
            ignition: { type: Number, default: 0, min: 0 },
            wildfire: { type: Number, default: 0, min: 0 },
            supernova: { type: Number, default: 0, min: 0 }
        },
        powerUps: {
            doubleXp: { type: Number, default: 0, min: 0 },
            shield: { type: Number, default: 0, min: 0 },
            timeExtension: { type: Number, default: 0, min: 0 },
            hintBooster: { type: Number, default: 0, min: 0 }
        }
    }

}, { timestamps: true });

module.exports = mongoose.model('ShopItem', shopItemSchema);