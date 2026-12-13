const mongoose = require("mongoose");

const JobEligibilityCodeSchema = new mongoose.Schema(
    {
        job: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            required: true,
            index: true
        },

        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
            index: true
        },

        issuedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        expiresAt: {
            type: Date,
            default: null
        },

        notes: {
            type: String,
            default: null
        },

        isActive: {
            type: Boolean,
            default: true
        },

        isUsed: {
            type: Boolean,
            default: false
        },

        usedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        usedAt: {
            type: Date,
            default: null
        },

        status: {
            type: String,
            enum: [
                "ACTIVE",
                "USED",
                "REVOKED"
            ],
            default: "ACTIVE"
        }

    },
    {
        timestamps: true
    }
);

module.exports =
    mongoose.model(
        "JobEligibilityCode",
        JobEligibilityCodeSchema
    );