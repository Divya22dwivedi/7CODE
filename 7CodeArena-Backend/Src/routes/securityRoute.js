const express = require("express");
const securityRouter = express.Router();
const { checkPasswordBreach } = require("../controllers/securityController");

const {
  availabilityRateLimit,
  
} = require("../middlewares/rateLimiter");

securityRouter.post("/password-breach-check", availabilityRateLimit, checkPasswordBreach);

module.exports = securityRouter;