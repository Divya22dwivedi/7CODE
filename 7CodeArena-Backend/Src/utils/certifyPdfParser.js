const { GoogleGenAI } = require('@google/genai');

const cleanLine = (line = '') => String(line).replace(/\r/g, '').trim();

const letterToIndex = (letter = '') => {
  const ch = String(letter).trim().toUpperCase();
  if (ch === 'A' || ch === '1') return 0;
  if (ch === 'B' || ch === '2') return 1;
  if (ch === 'C' || ch === '3') return 2;
  if (ch === 'D' || ch === '4') return 3;
  return -1;
};

const parseAnswerIndices = (raw = '') => {
  const text = String(raw).trim();
  const matches = text.match(/\b[A-Da-d1-4]\b/g) || [];
  const indices = [...new Set(matches.map(letterToIndex).filter((n) => n >= 0 && n <= 3))];
  return indices;
};

const normalizeDifficulty = (val = '') => {
  const lower = String(val).trim().toLowerCase();
  if (lower === 'basic') return 'Basic';
  if (lower === 'easy') return 'Easy';
  if (lower === 'medium') return 'Medium';
  if (lower === 'hard') return 'Hard';
  return 'Basic';
};

/**
 * Splits lines where multiple options appear on one line, e.g.
 * "A) Foo   B) Bar   C) Baz   D) Qux"
 */
const expandInlineOptions = (lines) => {
  const expanded = [];
  for (const rawLine of lines) {
    const line = cleanLine(rawLine);
    if (!line) {
      expanded.push('');
      continue;
    }

    // Split only when option markers B), C), D) or (B), (C), (D) appear mid-line after whitespace
    const parts = line.split(/\s+(?=(?:\([A-Da-d]\)|[A-Da-d][).:])\s+)/g);
    if (parts.length > 1 && /^(?:\([A-Da-d]\)|[A-Da-d][).:])\s+/.test(parts[0])) {
      for (const p of parts) {
        expanded.push(p.trim());
      }
    } else {
      expanded.push(line);
    }
  }
  return expanded;
};

/**
 * Parses an end-of-document Answer Key section if present.
 */
const extractTrailingAnswerKey = (text = '') => {
  const keyMap = new Map();
  const keyHeaderMatch = text.match(
    /(?:^|\n)\s*(?:answer\s*key\s*:?|answers\s*:?|correct\s*answers\s*:?)\s*(?:\n|$)([\s\S]+)$/i
  );
  if (!keyHeaderMatch) {
    return { bodyText: text, keyMap };
  }

  const keyBody = keyHeaderMatch[1];
  const pairRegex = /(?:Q\s*\.?\s*)?(\d+)\s*[-.):\s]+\s*\(?([A-Da-d1-4](?:\s*,\s*[A-Da-d1-4])*)\)?/g;
  let m;
  while ((m = pairRegex.exec(keyBody)) !== null) {
    const qNum = Number(m[1]);
    const indices = parseAnswerIndices(m[2]);
    if (qNum > 0 && indices.length > 0) {
      keyMap.set(qNum, indices);
    }
  }

  const bodyText =
    keyMap.size >= 1 ? text.slice(0, keyHeaderMatch.index).trim() : text;
  return { bodyText, keyMap };
};

/**
 * Deterministic MCQ parser supporting numbered questions, inline/multiline options,
 * inline Answer:/Ans: lines, and end-of-PDF Answer Key blocks.
 */
const parseMcqText = (rawText = '') => {
  const { bodyText, keyMap } = extractTrailingAnswerKey(String(rawText));
  const lines = expandInlineOptions(bodyText.split('\n'));

  const qStartRegex = /^(?:Q(?:uestion)?\s*\.?\s*(\d+)\s*[).:-]|(\d+)\s*[).])\s+(.+)$/i;
  const optRegex = /^(?:\(([A-Da-d])\)|([A-Da-d])[).:])\s*(.+)$/;
  const ansRegex =
    /^(?:Answer|Correct\s*Answer|Ans|Key)\s*[.:-]?\s*(.+)$/i;
  const expRegex = /^(?:Explanation|Reason|Hint)\s*[.:-]?\s*(.+)$/i;
  const diffRegex = /^(?:Difficulty|Level)\s*[.:-]?\s*(Basic|Easy|Medium|Hard)/i;
  const ptsRegex = /^(?:Points|Marks)\s*[.:-]?\s*(\d+)/i;

  const items = [];
  let current = null;
  let qCounter = 0;

  const finalizeCurrent = () => {
    if (!current) return;
    const opts = current.options.map((o) => o.trim()).filter(Boolean);
    if (current.question.trim() && opts.length === 4) {
      let correctAnswer = current.correctAnswer;
      if (correctAnswer.length === 0 && current.num && keyMap.has(current.num)) {
        correctAnswer = keyMap.get(current.num);
      }
      if (correctAnswer.length === 0 && current.rawAnswerText) {
        const matchedIdx = opts.findIndex(
          (o) => o.toLowerCase() === current.rawAnswerText.toLowerCase()
        );
        if (matchedIdx !== -1) correctAnswer = [matchedIdx];
      }

      items.push({
        kind: 'MCQ',
        question: current.question.trim(),
        questionType: correctAnswer.length > 1 ? 'Multi Select' : 'Single Select',
        options: opts,
        correctAnswer,
        difficulty: current.difficulty || 'Basic',
        points: current.points || 10,
        explanation: current.explanation.trim(),
        needsReview: correctAnswer.length === 0,
      });
    }
  };

  for (const rawLine of lines) {
    const line = cleanLine(rawLine);
    if (!line) continue;

    const qMatch = line.match(qStartRegex);
    if (qMatch) {
      finalizeCurrent();
      qCounter++;
      const num = Number(qMatch[1] || qMatch[2]) || qCounter;
      current = {
        num,
        question: qMatch[3].trim(),
        options: ['', '', '', ''],
        lastOptionIdx: -1,
        correctAnswer: [],
        rawAnswerText: '',
        explanation: '',
        difficulty: 'Basic',
        points: 10,
      };
      continue;
    }

    if (!current) continue;

    const optMatch = line.match(optRegex);
    if (optMatch) {
      const idx = letterToIndex(optMatch[1] || optMatch[2]);
      if (idx >= 0 && idx <= 3) {
        current.options[idx] = optMatch[3].trim();
        current.lastOptionIdx = idx;
        continue;
      }
    }

    const ansMatch = line.match(ansRegex);
    if (ansMatch) {
      current.rawAnswerText = ansMatch[1].trim();
      const parsed = parseAnswerIndices(ansMatch[1]);
      if (parsed.length > 0) {
        current.correctAnswer = parsed;
      }
      continue;
    }

    const expMatch = line.match(expRegex);
    if (expMatch) {
      current.explanation = expMatch[1].trim();
      continue;
    }

    const diffMatch = line.match(diffRegex);
    if (diffMatch) {
      current.difficulty = normalizeDifficulty(diffMatch[1]);
      continue;
    }

    const ptsMatch = line.match(ptsRegex);
    if (ptsMatch) {
      current.points = Math.max(1, Number(ptsMatch[1]) || 10);
      continue;
    }

    // Append continuation line to either last option or question body
    if (current.lastOptionIdx === -1) {
      current.question += `\n${line}`;
    } else if (current.explanation) {
      current.explanation += ` ${line}`;
    } else {
      current.options[current.lastOptionIdx] += ` ${line}`;
    }
  }

  finalizeCurrent();
  return items;
};

/**
 * Deterministic Coding Question parser supporting structured coding problem PDFs.
 */
const parseCodingText = (rawText = '') => {
  const text = String(rawText).replace(/\r/g, '').trim();
  if (!text) return [];

  // Split into problem blocks
  const blockSplitRegex =
    /(?=^(?:\s*(?:Problem|Coding\s*Problem|Question|Task)\s*(?:#|\d+)\s*[:.-]|\s*Title\s*:|\s*---\s*$))/gim;
  let rawBlocks = text
    .split(blockSplitRegex)
    .map((b) => b.replace(/^---\s*$/gm, '').trim())
    .filter(Boolean);

  // Secondary split if numbered headings like "1. Two Sum" followed by Input/Output appear
  if (rawBlocks.length <= 1) {
    const numberedBlocks = text
      .split(/(?=^\s*\d+\.\s+[A-Z].+$)/gm)
      .map((b) => b.trim())
      .filter((b) => /(?:input|output|description|sample|constraints)/i.test(b));
    if (numberedBlocks.length > 1) {
      rawBlocks = numberedBlocks;
    }
  }

  const problems = [];

  for (const block of rawBlocks) {
    const lines = block.split('\n').map((l) => l.trimEnd());
    if (lines.length === 0) continue;

    let title = '';
    let description = [];
    let constraints = [];
    let difficulty = 'Easy';
    let points = 20;
    let allowedLanguages = ['python', 'javascript', 'cpp', 'java'];
    const visibleTestCases = [];
    const hiddenTestCases = [];

    let section = 'description';
    let currentCase = null;
    let currentCaseType = 'visible';

    const flushCase = () => {
      if (!currentCase) return;
      if (String(currentCase.output || '').trim() !== '' || String(currentCase.input || '').trim() !== '') {
        if (currentCaseType === 'hidden') {
          hiddenTestCases.push({
            input: currentCase.input.trim(),
            output: currentCase.output.trim(),
          });
        } else {
          visibleTestCases.push({
            input: currentCase.input.trim(),
            output: currentCase.output.trim(),
            explanation: (currentCase.explanation || '').trim(),
          });
        }
      }
      currentCase = null;
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      if (i === 0 && !title) {
        const headerMatch = line.match(
          /^(?:(?:Problem|Coding\s*Problem|Question|Task)\s*(?:#|\d+)?\s*[:.-]\s*|Title\s*:\s*|\d+[).]\s*)(.+)$/i
        );
        title = (headerMatch ? headerMatch[1] : line).trim();
        continue;
      }

      const titleTag = line.match(/^Title\s*:\s*(.+)$/i);
      if (titleTag) {
        title = titleTag[1].trim();
        continue;
      }

      const diffTag = line.match(/^(?:Difficulty|Level)\s*:\s*(Basic|Easy|Medium|Hard)/i);
      if (diffTag) {
        difficulty = normalizeDifficulty(diffTag[1]);
        continue;
      }

      const ptsTag = line.match(/^(?:Points|Marks)\s*:\s*(\d+)/i);
      if (ptsTag) {
        points = Math.max(1, Number(ptsTag[1]) || 20);
        continue;
      }

      const langTag = line.match(/^(?:Languages|Allowed\s*Languages)\s*:\s*(.+)$/i);
      if (langTag) {
        const parsedLangs = langTag[1]
          .split(/[,/|]+/)
          .map((l) => l.trim().toLowerCase())
          .map((l) => (l === 'c++' ? 'cpp' : l))
          .filter((l) => ['python', 'javascript', 'cpp', 'java'].includes(l));
        if (parsedLangs.length > 0) allowedLanguages = [...new Set(parsedLangs)];
        continue;
      }

      if (/^(?:Description|Problem\s*Statement)\s*:?/i.test(line)) {
        flushCase();
        section = 'description';
        const rest = line.replace(/^(?:Description|Problem\s*Statement)\s*:?\s*/i, '');
        if (rest) description.push(rest);
        continue;
      }

      if (/^Constraints?\s*:?/i.test(line)) {
        flushCase();
        section = 'constraints';
        const rest = line.replace(/^Constraints?\s*:?\s*/i, '');
        if (rest) constraints.push(rest);
        continue;
      }

      if (/^Hidden\s*(?:Test\s*)?(?:Case|Input)\s*\d*\s*:?/i.test(line)) {
        flushCase();
        currentCaseType = 'hidden';
        currentCase = { input: '', output: '', explanation: '' };
        section = 'input';
        const rest = line.replace(/^Hidden\s*(?:Test\s*)?(?:Case|Input)\s*\d*\s*:?\s*/i, '');
        if (rest) currentCase.input = rest;
        continue;
      }

      if (/^(?:Sample\s*Input|Example\s*\d*\s*Input|Input)\s*\d*\s*:?/i.test(line)) {
        if (!currentCase || currentCase.output) {
          flushCase();
          currentCaseType = 'visible';
          currentCase = { input: '', output: '', explanation: '' };
        }
        section = 'input';
        const rest = line.replace(
          /^(?:Sample\s*Input|Example\s*\d*\s*Input|Input)\s*\d*\s*:?\s*/i,
          ''
        );
        if (rest) currentCase.input = currentCase.input ? `${currentCase.input}\n${rest}` : rest;
        continue;
      }

      if (/^(?:Sample\s*Output|Expected\s*Output|Example\s*\d*\s*Output|Output)\s*\d*\s*:?/i.test(line)) {
        if (!currentCase) {
          currentCaseType = 'visible';
          currentCase = { input: '', output: '', explanation: '' };
        }
        section = 'output';
        const rest = line.replace(
          /^(?:Sample\s*Output|Expected\s*Output|Example\s*\d*\s*Output|Output)\s*\d*\s*:?\s*/i,
          ''
        );
        if (rest) currentCase.output = currentCase.output ? `${currentCase.output}\n${rest}` : rest;
        continue;
      }

      if (/^Explanation\s*:?/i.test(line) && currentCase) {
        section = 'explanation';
        const rest = line.replace(/^Explanation\s*:?\s*/i, '');
        if (rest) currentCase.explanation = rest;
        continue;
      }

      if (/^Example\s*\d*\s*:?$/i.test(line)) {
        flushCase();
        continue;
      }

      if (section === 'constraints') {
        constraints.push(line);
      } else if (section === 'input' && currentCase) {
        currentCase.input = currentCase.input ? `${currentCase.input}\n${line}` : line;
      } else if (section === 'output' && currentCase) {
        currentCase.output = currentCase.output ? `${currentCase.output}\n${line}` : line;
      } else if (section === 'explanation' && currentCase) {
        currentCase.explanation = currentCase.explanation
          ? `${currentCase.explanation} ${line}`
          : line;
      } else {
        description.push(line);
      }
    }

    flushCase();

    const descText = description.join('\n').trim();
    if (!title || (!descText && visibleTestCases.length === 0 && hiddenTestCases.length === 0)) {
      continue;
    }

    problems.push({
      kind: 'CODING',
      title,
      description: descText || title,
      constraints: constraints.join('\n').trim(),
      allowedLanguages,
      visibleTestCases:
        visibleTestCases.length > 0 ? visibleTestCases : [{ input: '', output: '', explanation: '' }],
      hiddenTestCases:
        hiddenTestCases.length > 0
          ? hiddenTestCases
          : visibleTestCases.map((v) => ({ input: v.input, output: v.output })),
      difficulty,
      points,
      needsReview:
        visibleTestCases.every((v) => !v.output) && hiddenTestCases.every((h) => !h.output),
    });
  }

  return problems;
};

/**
 * Optional Gemini fallback when GEMINI_KEY is set and regex parser finds 0 items
 * (e.g., scanned PDFs or non-standard layouts).
 */
const parseWithGemini = async ({ pdfBuffer, extractedText, kindHint }) => {
  if (!process.env.GEMINI_KEY) return [];

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_KEY });
  const prompt = `Extract all ${
    kindHint === 'MCQ'
      ? 'MCQ questions'
      : kindHint === 'CODING'
      ? 'Coding problems'
      : 'MCQ and Coding questions'
  } from this document as a strict JSON array.
For each MCQ item use:
{"kind":"MCQ","question":"...","questionType":"Single Select"|"Multi Select","options":["A","B","C","D"],"correctAnswer":[0],"difficulty":"Basic"|"Easy"|"Medium"|"Hard","points":10,"explanation":""}
For each Coding item use:
{"kind":"CODING","title":"...","description":"...","constraints":"","allowedLanguages":["python","javascript","cpp","java"],"visibleTestCases":[{"input":"","output":"","explanation":""}],"hiddenTestCases":[{"input":"","output":""}],"difficulty":"Easy","points":20}
Return ONLY valid JSON array with no markdown code fences.`;

  const parts = [];
  if (pdfBuffer) {
    parts.push({
      inlineData: {
        mimeType: 'application/pdf',
        data: pdfBuffer.toString('base64'),
      },
    });
  }
  if (extractedText) {
    parts.push({ text: `Extracted text:\n${extractedText}\n\n${prompt}` });
  } else {
    parts.push({ text: prompt });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [{ role: 'user', parts }],
  });

  const raw = (response.text || '').replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
};

const parsePdfQuestions = async ({ pdfBuffer, extractedText = '', kindHint = 'AUTO' }) => {
  const hint = String(kindHint || 'AUTO').toUpperCase();
  let questions = [];
  let parserUsed = 'pattern';

  if (extractedText && extractedText.trim()) {
    if (hint === 'MCQ') {
      questions = parseMcqText(extractedText);
    } else if (hint === 'CODING') {
      questions = parseCodingText(extractedText);
    } else {
      const mcqs = parseMcqText(extractedText);
      const codings = parseCodingText(extractedText);
      questions = mcqs.length >= codings.length ? mcqs : codings;
      if (mcqs.length > 0 && codings.length > 0) {
        questions = [...mcqs, ...codings];
      }
    }
  }

  if (questions.length === 0 && process.env.GEMINI_KEY) {
    try {
      questions = await parseWithGemini({ pdfBuffer, extractedText, kindHint: hint });
      if (questions.length > 0) parserUsed = 'ai';
    } catch (aiErr) {
      console.error('Gemini PDF parse error:', aiErr.message);
    }
  }

  return { questions, parserUsed };
};

module.exports = {
  parseMcqText,
  parseCodingText,
  parsePdfQuestions,
};
