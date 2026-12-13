const { compileRemoteLatex } = require('../utils/latexUtility');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

const handleLatexCompile = async (req, res) => {
    const { code } = req.body;
    const jobId = uuidv4();

    if (!code) {
        return res.status(400).json({ error: "No LaTeX code provided" });
    }

    try {
        // Start remote compilation
        const pdfPath = await compileRemoteLatex(code, jobId);

        // Send the file to the frontend
        res.download(pdfPath, 'resume.pdf', (err) => {
            if (!err) {
                // Delete local temp PDF after sending
                fs.unlinkSync(pdfPath); 
            }
        });
    } catch (error) {
        console.error("Compilation failed:", error);
        res.status(500).json({ 
            error: "Failed to compile LaTeX", 
            details: error.message 
        });
    }
};

module.exports = { handleLatexCompile };