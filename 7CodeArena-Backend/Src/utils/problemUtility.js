const axios = require('axios');

// Automatically prepend http:// if missing and remove trailing slash
const formatHostUrl = (ipOrUrl) => {
  if (!ipOrUrl) return '';
  let url = ipOrUrl.trim();
  if (!/^https?:\/\//i.test(url)) {
    url = `http://${url}`;
  }
  return url.replace(/\/+$/, '');
};

const Judge0_Host_IP = formatHostUrl(process.env.JUDGE0_SERVER_IP);

// Optional RapidAPI / Auth headers if configured
const getJudgeHeaders = () => {
  const headers = {
    'Content-Type': 'application/json'
  };

  if (process.env.JUDGE0_API_KEY) {
    // If using RapidAPI
    headers['X-RapidAPI-Key'] = process.env.JUDGE0_API_KEY;
    headers['X-RapidAPI-Host'] = process.env.JUDGE0_API_HOST || 'judge0-ce.p.rapidapi.com';
    // If using self-hosted with Auth token:
    headers['X-Auth-Token'] = process.env.JUDGE0_API_KEY;
  }

  return headers;
};

/**
 * Maps language names to Judge0 language IDs (CE version defaults).
 */
const getLanguageById = (lang) => {
  if (!lang) {
    throw new Error('Language is required but was undefined/null');
  }

  const normalized = lang.toLowerCase().trim();

  const languageMap = {
    'c++': 54,     // C++ (GCC 9.2.0)
    'cpp': 54,
    'java': 62,    // Java (OpenJDK 13.0.1)
    'python': 71,  // Python (3.8.1)
    'python3': 71,
    'javascript': 63, // JavaScript (Node.js 12.14.0)
    'js': 63
  };

  const id = languageMap[normalized];
  if (!id) {
    throw new Error(`Unsupported language: ${lang}`);
  }
  return id;
};

/**
 * Submits a batch of test cases to Judge0.
 * Uses Base64 encoding and passes expected_output so Judge0 can evaluate status_id = 3 (Accepted).
 */
const submitBatch = async (submissions) => {
  try {
    if (!Judge0_Host_IP) {
      throw new Error('JUDGE0_SERVER_IP is not defined in environment variables');
    }

    if (!Array.isArray(submissions) || submissions.length === 0) {
      throw new Error('No submissions provided for Judge0 batch evaluation');
    }

    const payload = {
      submissions: submissions.map((s) => {
        const item = {
          language_id: s.language_id,
          source_code: Buffer.from(s.source_code || '').toString('base64'),
          stdin: Buffer.from(s.stdin || '').toString('base64')
        };

        // Expected output is CRITICAL: Without it, Judge0 will NEVER return status_id: 3 (Accepted)
        if (s.expected_output !== undefined && s.expected_output !== null) {
          item.expected_output = Buffer.from(String(s.expected_output).trim()).toString('base64');
        }

        return item;
      })
    };

    const response = await axios.post(
      `${Judge0_Host_IP}/submissions/batch`,
      payload,
      {
        params: {
          base64_encoded: 'true'
        },
        headers: getJudgeHeaders(),
        timeout: 10000 // 10s connection timeout
      }
    );

    return response.data; // Array of { token }
  } catch (error) {
    const errorDetails = error.response?.data || error.message;
    console.error('Judge0 Batch Submit Error:', errorDetails);
    throw new Error(`Judge0 Submit Failed: ${JSON.stringify(errorDetails)}`);
  }
};

/**
 * Polls Judge0 for the results of a batch submission.
 */
const submitToken = async (tokens) => {
  if (!tokens || tokens.length === 0) {
    return [];
  }

  const checkStatus = async () => {
    const response = await axios.get(
      `${Judge0_Host_IP}/submissions/batch`,
      {
        params: {
          tokens: tokens.join(','),
          base64_encoded: 'true',
          fields: 'status_id,stdout,stderr,compile_output,time,memory'
        },
        headers: getJudgeHeaders(),
        timeout: 10000
      }
    );

    return response.data.submissions || [];
  };

  let results = await checkStatus();
  let attempts = 0;
  const MAX_ATTEMPTS = 20;

  // status_id <= 2 means In Queue (1) or Processing (2)
  while (results.some((r) => r.status_id <= 2)) {
    if (attempts++ > MAX_ATTEMPTS) {
      throw new Error('Judge0 evaluation timed out after polling');
    }

    await new Promise((r) => setTimeout(r, 1200));
    results = await checkStatus();
  }

  const decode = (str) =>
    str ? Buffer.from(str, 'base64').toString('utf-8') : '';

  return results.map((r) => ({
    status_id: r.status_id,
    stdout: decode(r.stdout),
    stderr: decode(r.stderr),
    compile_output: decode(r.compile_output),
    time: r.time,
    memory: r.memory
  }));
};

module.exports = { getLanguageById, submitBatch, submitToken };