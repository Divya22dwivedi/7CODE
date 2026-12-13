const express = require('express');
const resumeLatexRouter = express.Router();
const userMiddleware = require("../middlewares/userMiddleware");
const { handleLatexCompile } = require('../controllers/latexController')

resumeLatexRouter.post('/compile-latex', handleLatexCompile);

module.exports = resumeLatexRouter; 