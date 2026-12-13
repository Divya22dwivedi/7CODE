const crypto = require("crypto");

const JobEligibilityCode = require("../models/jobEligibilityCodeModel");
const Job = require("../models/jobModel");
const User = require("../models/userModel");
const redisClient = require("../config/redis");


// ============================================================
// Generate Unique Code
// ============================================================

const generateUniqueCode = async () => {

    let code;
    let exists = true;

    while (exists) {

        code = crypto
            .randomBytes(6)
            .toString("hex")
            .toUpperCase();

        exists = await JobEligibilityCode.exists({
            code
        });

    }

    return code;
};


// ============================================================
// Clear Redis Cache For Job
// ============================================================

const clearJobCodeCache = async (jobId) => {

    try {

        await Promise.all([

            redisClient.del(
                `job:eligibility:codes:${jobId}`
            ),

            redisClient.del(
                `job:eligibility:code:${jobId}`
            )

        ]);

    } catch (error) {

        console.error(
            "Eligibility Code Cache Clear Error:",
            error.message
        );

    }

};


// ============================================================
// VERIFY CODE - USER
// ============================================================

exports.verifyCode = async ({
    userId,
    jobId,
    code
}) => {

    if (!jobId) {
        throw new Error("Job ID is required");
    }

    if (!code) {
        throw new Error("Eligibility code is required");
    }


    // --------------------------------------------------------
    // Check Job
    // --------------------------------------------------------

    const job = await Job.findById(jobId)
        .select(
            "title status isActive minimumBattleArenaLevel"
        )
        .lean();


    if (!job) {
        throw new Error("Job not found");
    }


    if (!job.isActive || job.status !== "Open") {

        return {

            valid: false,

            message: "This job is currently closed."

        };

    }


    // --------------------------------------------------------
    // Find Code
    // --------------------------------------------------------

    const eligibilityCode =
        await JobEligibilityCode.findOne({

            job: jobId,

            code: code.trim().toUpperCase()

        });


    if (!eligibilityCode) {

        return {

            valid: false,

            message: "Invalid eligibility code."

        };

    }


    // --------------------------------------------------------
    // Revoked
    // --------------------------------------------------------

    if (eligibilityCode.status === "REVOKED") {

        return {

            valid: false,

            message: "This eligibility code has been revoked."

        };

    }


    // --------------------------------------------------------
    // Inactive
    // --------------------------------------------------------

    if (eligibilityCode.isActive === false) {

        return {

            valid: false,

            message: "This eligibility code is inactive."

        };

    }


    // --------------------------------------------------------
    // Expiry
    // --------------------------------------------------------

    if (
        eligibilityCode.expiresAt &&
        eligibilityCode.expiresAt < new Date()
    ) {

        return {

            valid: false,

            message: "This eligibility code has expired."

        };

    }


    // --------------------------------------------------------
    // Already Used
    // --------------------------------------------------------

    if (eligibilityCode.isUsed) {

        return {

            valid: false,

            message: "This eligibility code has already been used."

        };

    }


    // --------------------------------------------------------
    // Code Assigned To Specific User
    // --------------------------------------------------------

    if (
        eligibilityCode.issuedTo &&
        eligibilityCode.issuedTo.toString() !==
        userId.toString()
    ) {

        return {

            valid: false,

            message:
                "This eligibility code is not assigned to your account."

        };

    }


    // --------------------------------------------------------
    // Successful Verification
    // --------------------------------------------------------

    return {

        valid: true,

        message:
            "Eligibility code verified successfully.",

        jobId,

        codeId: eligibilityCode._id,

        bypassBattleArenaLevel: true

    };

};



// ============================================================
// GENERATE ONE / MULTIPLE CODES - ADMIN
// ============================================================

exports.generateCodes = async ({
    jobId,
    quantity = 1,
    expiresAt = null,
    issuedTo = null,
    notes = null
}) => {

    if (!jobId) {
        throw new Error("Job ID is required");
    }


    // --------------------------------------------------------
    // Check Job
    // --------------------------------------------------------

    const job = await Job.findById(jobId)
        .select("_id title");


    if (!job) {
        throw new Error("Job not found");
    }


    quantity = Number(quantity);


    if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 1000
    ) {

        throw new Error(
            "Quantity must be between 1 and 1000"
        );

    }


    // --------------------------------------------------------
    // Validate Issued User
    // --------------------------------------------------------

    if (issuedTo) {

        const user = await User.findById(issuedTo)
            .select("_id");

        if (!user) {
            throw new Error("Issued user not found");
        }

    }


    // --------------------------------------------------------
    // Generate Codes
    // --------------------------------------------------------

    const documents = [];


    for (let i = 0; i < quantity; i++) {

        const code = await generateUniqueCode();


        documents.push({

            job: jobId,

            code,

            issuedTo: issuedTo || null,

            expiresAt: expiresAt
                ? new Date(expiresAt)
                : null,

            notes: notes || null,

            isActive: true,

            isUsed: false,

            status: "ACTIVE"

        });

    }


    const createdCodes =
        await JobEligibilityCode.insertMany(
            documents
        );


    await clearJobCodeCache(jobId);


    return createdCodes;

};



// ============================================================
// GET ALL CODES FOR JOB - ADMIN
// ============================================================

exports.getCodesByJob = async (jobId) => {

    if (!jobId) {
        throw new Error("Job ID is required");
    }


    const cacheKey =
        `job:eligibility:codes:${jobId}`;


    const cached =
        await redisClient.get(cacheKey);


    if (cached) {

        console.log(
            "✅ Eligibility Codes Served From Redis"
        );

        return JSON.parse(cached);

    }


    const codes =
        await JobEligibilityCode.find({

            job: jobId

        })

        .populate(
            "issuedTo",
            "name email"
        )

        .sort({
            createdAt: -1
        })

        .lean();


    await redisClient.set(

        cacheKey,

        JSON.stringify(codes),

        {
            EX: 60 * 10
        }

    );


    return codes;

};



// ============================================================
// GET SINGLE CODE - ADMIN
// ============================================================

exports.getCode = async (codeId) => {

    const code =
        await JobEligibilityCode.findById(codeId)

        .populate(
            "job",
            "title company status"
        )

        .populate(
            "issuedTo",
            "name email"
        )

        .lean();


    if (!code) {

        throw new Error(
            "Eligibility code not found"
        );

    }


    return code;

};



// ============================================================
// UPDATE CODE - ADMIN
// ============================================================

exports.updateCode = async (
    codeId,
    updateData
) => {

    const allowedFields = [

        "expiresAt",

        "notes",

        "issuedTo",

        "isActive"

    ];


    const updates = {};


    for (const field of allowedFields) {

        if (
            updateData[field] !== undefined
        ) {

            updates[field] =
                updateData[field];

        }

    }


    if (updates.issuedTo) {

        const user =
            await User.findById(
                updates.issuedTo
            )
            .select("_id");


        if (!user) {

            throw new Error(
                "Issued user not found"
            );

        }

    }


    const code =
        await JobEligibilityCode.findByIdAndUpdate(

            codeId,

            {
                $set: updates
            },

            {
                new: true,
                runValidators: true
            }

        );


    if (!code) {

        throw new Error(
            "Eligibility code not found"
        );

    }


    await clearJobCodeCache(
        code.job
    );


    return code;

};



// ============================================================
// DELETE CODE - ADMIN
// ============================================================

exports.deleteCode = async (codeId) => {

    const code =
        await JobEligibilityCode.findById(
            codeId
        );


    if (!code) {

        throw new Error(
            "Eligibility code not found"
        );

    }


    const jobId = code.job;


    await JobEligibilityCode.findByIdAndDelete(
        codeId
    );


    await clearJobCodeCache(jobId);


    return {

        message:
            "Eligibility code deleted successfully"

    };

};



// ============================================================
// REVOKE CODE - ADMIN
// ============================================================

exports.revokeCode = async (codeId) => {

    const code =
        await JobEligibilityCode.findById(
            codeId
        );


    if (!code) {

        throw new Error(
            "Eligibility code not found"
        );

    }


    if (code.isUsed) {

        throw new Error(
            "Used eligibility codes cannot be revoked"
        );

    }


    code.status = "REVOKED";

    code.isActive = false;


    await code.save();


    await clearJobCodeCache(
        code.job
    );


    return code;

};



// ============================================================
// ACTIVATE CODE - ADMIN
// ============================================================

exports.activateCode = async (codeId) => {

    const code =
        await JobEligibilityCode.findById(
            codeId
        );


    if (!code) {

        throw new Error(
            "Eligibility code not found"
        );

    }


    if (code.isUsed) {

        throw new Error(
            "Used eligibility codes cannot be reactivated"
        );

    }


    if (
        code.expiresAt &&
        code.expiresAt < new Date()
    ) {

        throw new Error(
            "Expired eligibility code cannot be activated"
        );

    }


    code.status = "ACTIVE";

    code.isActive = true;


    await code.save();


    await clearJobCodeCache(
        code.job
    );


    return code;

};