const mongoose = require('mongoose');
const { Schema } = mongoose;
  
const userSchema = new Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        index: true,
        minLength: 3,
        maxLength: 20,
        lowercase: true
    },    
    emailId: {
        type: String,
        required: true,
        unique: true,
        index: true,
        trim: true,
        lowercase: true,
        immutable: true
    },
    state: {
        type: String,
        required: true,
        trim: true,
    }, 
    currentSession: {
        type: String,
        default: null
    },
    mcqSolved: [{
        mcq: { type: mongoose.Schema.Types.ObjectId, ref: "MCQ" },
        isCorrect: { type: Boolean, default: false },
        wrongAttempts: { type: [Number], default: [] },
        solvedAt: { type: Date, default: Date.now }
    }],
    emailVerified: { type: Boolean, default: false },
    emailVerifyToken: String,
    emailVerifyExpiry: Date,
    password: {
        type: String,
        required: function() {
            return !this.googleId && !this.githubId && !this.facebookId && !this.discordId && !this.snapchatId && !this.instagramId;
        },
        minLength: 8
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    githubId: {
        type: String,
        unique: true,
        sparse: true
    },
    instagramId: {
        type: String,
        unique: true,
        sparse: true
    },
    snapchatId: {
        type: String,
        unique: true,
        sparse: true
    },
    facebookId: { 
        type: String, 
        unique: true, 
        sparse: true 
    },
    discordId: { 
        type: String, 
        unique: true, 
        sparse: true 
    },
    role: {
        type: String,
        enum: ['user', 'admin', 'super_admin'],
        default: 'user',
        index: true
    },
    permissions: {
        type: [String],
        default: []
    },
    isPremium: { 
        type: Boolean, 
        default: false 
    },
    subscriptionType: { 
        type: String, 
        enum: ['none', 'monthly', 'yearly'], 
        default: 'none' 
    },
    premiumSince: { 
        type: Date 
    },
    premiumUntil: { 
        type: Date 
    },
    razorpayOrderId: { 
        type: String 
    },
    solvedProblems: [{
        problem: { type: Schema.Types.ObjectId, ref: 'problem' },
        solvedAt: { type: Date, default: Date.now },
        language: String,        
        runtime: Number,        
        memory: Number          
    }],

    currentStreak: { type: Number, default: 0 },
    bestStreak: { type: Number, default: 0 },
    lastActivityDate: Date,

    avatar: {
        public_id: {
            type: String,
            default: "default_01"
        },
        url: {
            type: String,
            default: "/avatars/boy-01.png"
        }
    },
    forgotPasswordToken: String,
    forgotPasswordExpire: Date,

    // Track which achievement milestones have been claimed by the user
    claimedMilestones: [{
        achievement: { type: mongoose.Schema.Types.ObjectId, ref: "Achievement" },
        tier: { type: Number, enum: [1, 2, 3, 4, 5, 6, 7] },
        claimedAt: { type: Date, default: Date.now }
    }],

    gender: { type: String, default: '' },
    location: { type: String, default: '' },
    birthday: { type: String, default: '' },
    summary: { type: String, default: '' },
    website: { type: String, default: '' },
    github: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    twitter: { type: String, default: '' },
    work: { type: String, default: '' },
    education: { type: String, default: '' },
    skills: { type: [String], default: [] },
 
    // Currency & Inventory (Synced with Achievement Reward Types)
    coins: { type: Number, default: 1000 },
    
    // 4 types of vouchers
    vouchers: {
        sparkVoucher: { type: Number, default: 0 },
        ignitionVoucher: { type: Number, default: 0 },
        wildfireVoucher: { type: Number, default: 0 },
        supernovaVoucher: { type: Number, default: 0 }
    },

    // Event Tickets
    eventTickets: { type: Number, default: 0 },

    // Power Ups Inventory
    powerUps: {
        doubleXp: { type: Number, default: 0 },
        shield: { type: Number, default: 0 },
        timeExtension: { type: Number, default: 0 },
        hintBooster: { type: Number, default: 0 }
    },

    nextBonusTime: { type: Date, default: Date.now },
    level: { type: Number, default: 1 },
    experience: { type: Number, default: 0 }, 
    xpToNextLevel: { type: Number, default: 15 }, 

    // Identity & 7 Leagues
    uniqueId: { type: String, unique: true }, 
    league: { 
        type: String, 
        enum: ['wrecker', 'challenger', 'executor', 'dominator', 'conqueror', 'supreme', 'overlord'], 
        default: 'wrecker' 
    },
 
    // Stats (Used for calculating Achievement Progress)
    totalWinning: { type: Number, default: 0 },
    gamesWon: { type: Number, default: 0 },
    totalGames: { type: Number, default: 0 },
    winPercentage: { type: Number, default: 0 },
    tournamentsWon: { type: Number, default: 0 },
    totalTournaments: { type: Number, default: 0 },
    winStreak: { type: Number, default: 0 },

    videoRewardCount: { type: Number, default: 0 },
    lastVideoReset: { type: Date, default: Date.now },
    guildId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Guild',
        default: null
    },
 
    // Collections
    superCards: { type: Map, of: String, default: {} },
    achievements: { type: Map, of: String, default: {} },

    fullName: {
        type: String,
        trim: true,
        default: ''
    },

    savedJobs: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job"
    }],

    certificates: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Certificate"
    }]

}, { timestamps: true });

userSchema.pre('save', function(next) {
    try {
        if (!this.uniqueId) {
            const gen = () => Math.floor(100 + Math.random() * 900);
            this.uniqueId = `${gen()}-${gen()}-${gen()}-${Math.floor(Math.random() * 10)}`;
        }
        
        if (this.totalGames && this.totalGames > 0) {
            this.winPercentage = Math.round((this.gamesWon / this.totalGames) * 100);
        }

        // ✅ Check karein ki next ek function hai ya nahi taaki crash na ho
        if (typeof next === 'function') {
            next();
        }
    } catch (err) {
        console.error("User Schema Save Error:", err);
        if (typeof next === 'function') {
            next(err); // Mongoose ko error pass karne ke liye
        }
    }
});

userSchema.post('findOneAndDelete', async function (userInfo) {
    if (userInfo) {
        await mongoose.model('submission').deleteMany({ userId: userInfo._id });
    }
});

const User = mongoose.model("user", userSchema);

module.exports = User;