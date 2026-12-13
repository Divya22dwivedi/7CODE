const { Client } = require('ssh2');
const fs = require('fs');
const path = require('path');

const sshConfig = {
    host: '20.51.117.68', 
    port: 22,
    username: 'azureuser',
    password: '@Abcde123456' 
};

const compileRemoteLatex = (latexCode, jobId) => {
    return new Promise((resolve, reject) => {
        const localTempDir = path.join(__dirname, '..', 'temp'); 
        if (!fs.existsSync(localTempDir)) {
            fs.mkdirSync(localTempDir, { recursive: true });
        }

        const conn = new Client();

        conn.on('ready', () => {
            const remoteDir = `/home/azureuser/temp_${jobId}`;
            const remoteTex = `${remoteDir}/main.tex`;
            const remotePdf = `${remoteDir}/main.pdf`;

            // STEP 1: Convert LaTeX code to Base64 locally. 
            // This hides backslashes from the Linux Shell.
            const base64Code = Buffer.from(latexCode).toString('base64');

            // STEP 2: Use a command that decodes the Base64 on the server.
            // We use 'printf' to handle large strings more reliably than 'echo'.
            const remoteCmd = `mkdir -p ${remoteDir} && printf "${base64Code}" | base64 -d > ${remoteTex} && cd ${remoteDir} && pdflatex -interaction=nonstopmode -halt-on-error main.tex`;

            conn.exec(remoteCmd, (err, stream) => {
                if (err) { conn.end(); return reject(err); }

                let output = '';
                stream.on('data', (data) => { output += data; });
                stream.stderr.on('data', (data) => { output += data; });

                stream.on('close', (code) => {
                    if (code === 0 || output.includes("Output written on")) {
                        conn.sftp((err, sftp) => {
                            if (err) { conn.end(); return reject(err); }
                            const localPath = path.join(localTempDir, `${jobId}.pdf`);
                            sftp.fastGet(remotePdf, localPath, {}, (downloadErr) => {
                                // Cleanup remote files
                                conn.exec(`rm -rf ${remoteDir}`, () => {
                                    conn.end();
                                    if (downloadErr) reject(new Error("File download failed"));
                                    else resolve(localPath);
                                });
                            });
                        });
                    } else {
                        // LOG THE FILE CONTENT ON SERVER TO SEE WHAT ACTUALLY GOT WRITTEN
                        conn.exec(`cat ${remoteTex}`, (catErr, catStream) => {
                            let fileContent = '';
                            catStream.on('data', (d) => fileContent += d);
                            catStream.on('close', () => {
                                console.log("--- ACTUAL CONTENT OF main.tex ON SERVER ---");
                                console.log(fileContent);
                                console.log("-------------------------------------------");
                                conn.end();
                                reject(new Error("LaTeX Error: See console for log."));
                            });
                        });
                    }
                });
            });
        }).on('error', (err) => {
            reject(new Error("SSH Failed: " + err.message));
        }).connect(sshConfig);
    });
};

module.exports = { compileRemoteLatex };  