const express = require("express");

const jobEligibilityCodeRouter = express.Router();

const jobEligibilityCodeController = require("../controllers/jobEligibilityCodeController");

const adminMiddleware = require("../middlewares/adminMiddleware");
const userMiddleware = require("../middlewares/userMiddleware");


// =====================================================
// User Routes
// =====================================================

// Verify eligibility code for a job
jobEligibilityCodeRouter.post(
  "/verify",
  userMiddleware,
  jobEligibilityCodeController.verifyCode
);


// =====================================================
// Admin Routes
// =====================================================

// Generate one or multiple codes
jobEligibilityCodeRouter.post(
  "/generate",
  adminMiddleware,
  jobEligibilityCodeController.generateCodes
);

// Get all codes for a specific job
jobEligibilityCodeRouter.get(
  "/job/:jobId",
  adminMiddleware,
  jobEligibilityCodeController.getCodesByJob
);

// Get details of a single code
jobEligibilityCodeRouter.get(
  "/:codeId",
  adminMiddleware,
  jobEligibilityCodeController.getCode
);

// Update a code (expiry, notes, issuedTo, etc.)
jobEligibilityCodeRouter.put(
  "/update/:codeId",
  adminMiddleware,
  jobEligibilityCodeController.updateCode
);

// Delete a code
jobEligibilityCodeRouter.delete(
  "/delete/:codeId",
  adminMiddleware,
  jobEligibilityCodeController.deleteCode
);

// Revoke a code without deleting it
jobEligibilityCodeRouter.patch(
  "/revoke/:codeId",
  adminMiddleware,
  jobEligibilityCodeController.revokeCode
);

// Reactivate a revoked code
jobEligibilityCodeRouter.patch(
  "/activate/:codeId",
  adminMiddleware,
  jobEligibilityCodeController.activateCode
);

module.exports = jobEligibilityCodeRouter;