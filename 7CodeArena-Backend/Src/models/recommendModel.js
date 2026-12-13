const mongoose = require('mongoose');

const RecommendSectionSchema = new mongoose.Schema({
    sectionType: {
        type: String,
        enum: ['insights', 'partners', 'accreditations', 'team'],
        required: true,
        unique: true
    },
    
    // ==========================================
    // 1. INSIGHTS SECTION DATA
    // ==========================================
    founder: {
        name: { type: String, default: "Saket Kumar (SKy)" },
        role: { type: String, default: "Founder & CEO" },
        tagline: { type: String, default: "7CodeArena" },
        image: { type: String, default: "/founder.png" },
        examBadge: {
            exam: { type: String, default: "NIMCET 2023" },
            rank: { type: String, default: "AIR 399" }
        },
        socials: {
            instagram: { type: String, default: "https://www.instagram.com/im_sa_ket/" },
            linkedin: { type: String, default: "https://www.linkedin.com/in/saket-sky/" },
            email: { type: String, default: "mailto:ceo@7codearena.com" },
            topmate: { type: String, default: "https://topmate.io/ceo_7codearena/" }
        },
        visions: [
            {
                icon: { type: String, default: '🚀' },
                title: { type: String, required: true },
                description: { type: String, required: true }
            }
        ]
    },

    // ==========================================
    // 2. PARTNERSHIPS & ACCREDITATIONS DATA
    // ==========================================
    partners: [
        {
            name: { type: String, default: "Partnering Soon" },
            category: { type: String, default: "Ecosystem Ally" },
            logoUrl: { type: String, default: "" },
            isActive: { type: Boolean, default: false }
        }
    ],

    accreditations: [
        {
            title: { type: String, required: true },
            badgeText: { type: String, required: true },
            description: { type: String, required: true },
            imageUrl: { type: String, required: true },
            statusText: { type: String, default: "Status: Active" },
            verificationBadge: { type: String, default: "Verified" }
        }
    ],

    // ==========================================
    // 3. TEAM RECOGNITION & VOICES DATA
    // ==========================================
    teamMembers: [
        {
            name: { type: String, required: true },
            position: { type: String, required: true },
            employmentType: { type: String, enum: ['Full-Time', 'Intern'], required: true },
            period: { type: String, required: true },
            image: { type: String, required: true },
            feedback: { type: String, required: true },
            socials: {
                github: { type: String, default: '' },
                instagram: { type: String, default: '' },
                linkedin: { type: String, default: '' },
                email: { type: String, default: '' }
            },
            displayOrder: { type: Number, default: 0 }
        }
    ],

    isActive: { type: Boolean, default: true }

}, { timestamps: true });

module.exports = mongoose.model('RecommendSection', RecommendSectionSchema);