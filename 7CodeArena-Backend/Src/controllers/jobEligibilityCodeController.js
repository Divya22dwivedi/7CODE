const jobEligibilityCodeService = require("../services/jobEligibilityCodeService");


// ============================================================
// VERIFY ELIGIBILITY CODE - USER
// POST /verify
// ============================================================

exports.verifyCode = async (req, res) => {

    try {

        const {
            jobId,
            code
        } = req.body;


        if (!jobId) {

            return res.status(400).json({

                success: false,

                error: "Job ID is required"

            });

        }


        if (!code) {

            return res.status(400).json({

                success: false,

                error: "Eligibility code is required"

            });

        }


        const result =
            await jobEligibilityCodeService.verifyCode({

                userId: req.user._id,

                jobId,

                code

            });


        return res.status(200).json({

            success: true,

            ...result

        });

    } catch (err) {

        console.error(
            "Verify Eligibility Code Error:",
            err
        );


        return res.status(400).json({

            success: false,

            error: err.message

        });

    }

};



// ============================================================
// GENERATE CODES - ADMIN
// POST /generate
// ============================================================

exports.generateCodes = async (req, res) => {

    try {

        const {
            jobId,
            quantity,
            expiresAt,
            issuedTo,
            notes
        } = req.body;


        if (!jobId) {

            return res.status(400).json({

                success: false,

                error: "Job ID is required"

            });

        }


        const codes =
            await jobEligibilityCodeService.generateCodes({

                jobId,

                quantity,

                expiresAt,

                issuedTo,

                notes

            });


        return res.status(201).json({

            success: true,

            message:
                `${codes.length} eligibility code(s) generated successfully`,

            count: codes.length,

            codes

        });

    } catch (err) {

        console.error(
            "Generate Eligibility Codes Error:",
            err
        );


        return res.status(400).json({

            success: false,

            error: err.message

        });

    }

};



// ============================================================
// GET ALL CODES FOR JOB - ADMIN
// GET /job/:jobId
// ============================================================

exports.getCodesByJob = async (req, res) => {

    try {

        const {
            jobId
        } = req.params;


        const codes =
            await jobEligibilityCodeService.getCodesByJob(
                jobId
            );


        return res.status(200).json({

            success: true,

            count: codes.length,

            codes

        });

    } catch (err) {

        console.error(
            "Get Job Eligibility Codes Error:",
            err
        );


        return res.status(400).json({

            success: false,

            error: err.message

        });

    }

};



// ============================================================
// GET SINGLE CODE - ADMIN
// GET /:codeId
// ============================================================

exports.getCode = async (req, res) => {

    try {

        const {
            codeId
        } = req.params;


        const code =
            await jobEligibilityCodeService.getCode(
                codeId
            );


        return res.status(200).json({

            success: true,

            code

        });

    } catch (err) {

        console.error(
            "Get Eligibility Code Error:",
            err
        );


        return res.status(404).json({

            success: false,

            error: err.message

        });

    }

};



// ============================================================
// UPDATE CODE - ADMIN
// PUT /update/:codeId
// ============================================================

exports.updateCode = async (req, res) => {

    try {

        const {
            codeId
        } = req.params;


        const code =
            await jobEligibilityCodeService.updateCode(

                codeId,

                req.body

            );


        return res.status(200).json({

            success: true,

            message:
                "Eligibility code updated successfully",

            code

        });

    } catch (err) {

        console.error(
            "Update Eligibility Code Error:",
            err
        );


        return res.status(400).json({

            success: false,

            error: err.message

        });

    }

};



// ============================================================
// DELETE CODE - ADMIN
// DELETE /delete/:codeId
// ============================================================

exports.deleteCode = async (req, res) => {

    try {

        const {
            codeId
        } = req.params;


        const result =
            await jobEligibilityCodeService.deleteCode(
                codeId
            );


        return res.status(200).json({

            success: true,

            ...result

        });

    } catch (err) {

        console.error(
            "Delete Eligibility Code Error:",
            err
        );


        return res.status(400).json({

            success: false,

            error: err.message

        });

    }

};



// ============================================================
// REVOKE CODE - ADMIN
// PATCH /revoke/:codeId
// ============================================================

exports.revokeCode = async (req, res) => {

    try {

        const {
            codeId
        } = req.params;


        const code =
            await jobEligibilityCodeService.revokeCode(
                codeId
            );


        return res.status(200).json({

            success: true,

            message:
                "Eligibility code revoked successfully",

            code

        });

    } catch (err) {

        console.error(
            "Revoke Eligibility Code Error:",
            err
        );


        return res.status(400).json({

            success: false,

            error: err.message

        });

    }

};

  

// ============================================================
// ACTIVATE CODE - ADMIN
// PATCH /activate/:codeId
// ============================================================

exports.activateCode = async (req, res) => {

    try {

        const {
            codeId
        } = req.params;


        const code =
            await jobEligibilityCodeService.activateCode(
                codeId
            );


        return res.status(200).json({

            success: true,

            message:
                "Eligibility code activated successfully",

            code

        });

    } catch (err) {

        console.error(
            "Activate Eligibility Code Error:",
            err
        );


        return res.status(400).json({

            success: false,

            error: err.message

        });

    }

};