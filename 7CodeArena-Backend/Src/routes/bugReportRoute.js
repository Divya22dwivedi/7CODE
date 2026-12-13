const express = require('express');
const bugReportRouter = express.Router();
const bugReportController = require('../controllers/bugReportController');

const userMiddleware = require("../middlewares/userMiddleware");


// User Routes
bugReportRouter.post(
  "/report",
  userMiddleware,
  bugReportController.submitBugReport
);



module.exports = bugReportRouter;