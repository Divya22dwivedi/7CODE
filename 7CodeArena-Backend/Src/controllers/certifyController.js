const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const CertificationTrack = require('../models/certificationTrackModel');
const CertificationAttempt = require('../models/certificationAttemptModel');
const Certificate = require('../models/certificateModel');
const CertifyQuestion = require('../models/certifyQuestionModel');
const MCQ = require('../models/mcqModel');
const Problem = require('../models/problemModel');
const User = require('../models/userModel');
const redisClient = require('../config/redis');
const { getLanguageById, submitBatch, submitToken } = require('../utils/problemUtility');
const { parsePdfQuestions } = require('../utils/certifyPdfParser');

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const normalizeText = (str = '') => String(str).replace(/\r/g, '').trim();

const normalizeLanguage = (lang = '') => {
  const clean = String(lang).trim().toLowerCase();
  if (clean === 'cpp') return 'c++';
  if (clean === 'js') return 'javascript';
  return clean;
};

const shuffleArray = (items = []) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const arraysEqual = (a = [], b = []) => {
  const sa = [...new Set(a.map(Number))].sort((x, y) => x - y);
  const sb = [...new Set(b.map(Number))].sort((x, y) => x - y);
  if (sa.length !== sb.length) return false;
  return sa.every((val, idx) => val === sb[idx]);
};

const generateCertificateId = async (trackSlug) => {
  const codePart = String(trackSlug || 'CERT')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 6) || 'CERT';
  const year = new Date().getFullYear();

  for (let i = 0; i < 6; i++) {
    const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
    const candidate = `7CA-${codePart}-${year}-${rand}`;
    const exists = await Certificate.exists({ certificateId: candidate });
    if (!exists) return candidate;
  }

  return `7CA-${codePart}-${year}-${Date.now().toString(36).toUpperCase()}`;
};

const getOptionalUserId = async (req) => {
  try {
    const token = req.cookies?.token;
    if (!token) return null;

    const payload = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const isBlacklisted = await redisClient.exists(`token:${token}`);
    if (isBlacklisted === 1 || isBlacklisted === true) return null;

    return payload.id || payload._id || null;
  } catch {
    return null;
  }
};

const applyAnswerUpdates = (attempt, mcqAnswers = [], dsaAnswers = []) => {
  if (Array.isArray(mcqAnswers) && mcqAnswers.length > 0) {
    const mcqMap = new Map(
      mcqAnswers.map((item) => [
        String(item.questionId || item.question),
        Array.isArray(item.selectedOptions)
          ? item.selectedOptions.map(Number).filter((n) => !Number.isNaN(n))
          : [],
      ])
    );

    attempt.mcqQuestions.forEach((q) => {
      const qId = String(q.question);
      if (mcqMap.has(qId)) {
        q.selectedOptions = mcqMap.get(qId);
      }
    });
  }

  if (Array.isArray(dsaAnswers) && dsaAnswers.length > 0) {
    const dsaMap = new Map(
      dsaAnswers.map((item) => [String(item.problemId || item.problem), item])
    );

    attempt.dsaQuestions.forEach((p) => {
      const pId = String(p.problem);
      if (dsaMap.has(pId)) {
        const update = dsaMap.get(pId);
        if (typeof update.code === 'string') {
          p.code = update.code;
        }
        if (typeof update.language === 'string' && update.language.trim()) {
          p.language = normalizeLanguage(update.language);
        }
      }
    });
  }
};

const evaluateJudgeForProblem = async (problem, code, language) => {
  const testCases =
    Array.isArray(problem.hiddenTestCases) && problem.hiddenTestCases.length > 0
      ? problem.hiddenTestCases
      : problem.visibleTestCases || [];

  if (!code || !code.trim()) {
    return {
      passedTestCases: 0,
      totalTestCases: testCases.length,
      verdict: 'not_attempted',
      errorMessage: null,
    };
  }

  if (testCases.length === 0) {
    return {
      passedTestCases: 0,
      totalTestCases: 0,
      verdict: 'error',
      errorMessage: 'No test cases configured for this problem.',
    };
  }

  const normalizedLang = normalizeLanguage(language || 'javascript');
  const languageId = getLanguageById(normalizedLang);

  const submissions = testCases.map((tc) => ({
    source_code: code,
    language_id: languageId,
    stdin: tc.input,
    expected_output: tc.output,
  }));

  const batchResponse = await submitBatch(submissions);
  const tokens = batchResponse.map((t) => t.token);
  const results = await submitToken(tokens);

  let passedTestCases = 0;
  let verdict = 'accepted';
  let errorMessage = null;

  for (let i = 0; i < results.length; i++) {
    const test = results[i];
    const expected = normalizeText(testCases[i].output);
    const actual = normalizeText(test.stdout);

    if (test.status_id !== 3) {
      verdict = test.status_id === 4 ? 'error' : 'wrong';
      errorMessage =
        test.stderr || test.compile_output || test.message || 'Execution Error';
      break;
    }

    if (actual !== expected) {
      verdict = 'wrong';
      errorMessage = 'Wrong Answer';
      break;
    }

    passedTestCases++;
  }

  return {
    passedTestCases,
    totalTestCases: testCases.length,
    verdict,
    errorMessage,
  };
};

const issueCertificateForAttempt = async (attempt, track, user) => {
  const existingCert = await Certificate.findOne({
    user: user._id,
    track: track._id,
    status: 'ACTIVE',
  });

  if (existingCert) {
    return existingCert;
  }

  const certificateId = await generateCertificateId(track.slug);
  const baseUrl = (process.env.FRONTEND_URL || 'https://7codearena.com').replace(/\/+$/, '');
  const verificationUrl = `${baseUrl}/certify/verify/${certificateId}`;

  const cert = await Certificate.create({
    certificateId,
    user: user._id,
    track: track._id,
    attempt: attempt._id,
    recipientName: attempt.candidateName || user.fullName || user.username,
    username: user.username,
    trackTitle: track.title,
    trackSlug: track.slug,
    category: track.category,
    level: track.level,
    skillsCovered: track.skillsCovered || [],
    scorePercentage: attempt.percentage,
    issuedAt: new Date(),
    status: 'ACTIVE',
    verificationUrl,
  });

  await User.findByIdAndUpdate(user._id, {
    $addToSet: { certificates: cert._id },
  });

  return cert;
};

const evaluateAttempt = async (attempt, track, user, autoSubmitted = false) => {
  let earnedScore = 0;
  let totalScore = 0;

  // 1. Evaluate MCQs (supports both global MCQ and dedicated CertifyQuestion)
  const globalMcqIds = attempt.mcqQuestions
    .filter((q) => q.sourceModel !== 'CertifyQuestion')
    .map((q) => q.question);
  const customMcqIds = attempt.mcqQuestions
    .filter((q) => q.sourceModel === 'CertifyQuestion')
    .map((q) => q.question);

  const [globalMcqDocs, customMcqDocs] = await Promise.all([
    globalMcqIds.length > 0 ? MCQ.find({ _id: { $in: globalMcqIds } }).lean() : [],
    customMcqIds.length > 0 ? CertifyQuestion.find({ _id: { $in: customMcqIds } }).lean() : [],
  ]);

  const mcqDocMap = new Map([
    ...globalMcqDocs.map((m) => [String(m._id), m]),
    ...customMcqDocs.map((m) => [String(m._id), m]),
  ]);

  for (const qItem of attempt.mcqQuestions) {
    const doc = mcqDocMap.get(String(qItem.question));
    const qPoints = qItem.points || doc?.points || 10;
    totalScore += qPoints;

    const correct = doc ? arraysEqual(qItem.selectedOptions, doc.correctAnswer) : false;
    qItem.isCorrect = correct;
    qItem.earnedPoints = correct ? qPoints : 0;
    earnedScore += qItem.earnedPoints;
  }

  // 2. Evaluate DSA / Coding problems (supports both global Problem and dedicated CertifyQuestion)
  const globalDsaIds = attempt.dsaQuestions
    .filter((p) => p.sourceModel !== 'CertifyQuestion')
    .map((p) => p.problem);
  const customDsaIds = attempt.dsaQuestions
    .filter((p) => p.sourceModel === 'CertifyQuestion')
    .map((p) => p.problem);

  const [globalProblemDocs, customProblemDocs] = await Promise.all([
    globalDsaIds.length > 0 ? Problem.find({ _id: { $in: globalDsaIds } }).lean() : [],
    customDsaIds.length > 0 ? CertifyQuestion.find({ _id: { $in: customDsaIds } }).lean() : [],
  ]);

  const problemDocMap = new Map([
    ...globalProblemDocs.map((p) => [String(p._id), p]),
    ...customProblemDocs.map((p) => [String(p._id), p]),
  ]);

  for (const pItem of attempt.dsaQuestions) {
    const doc = problemDocMap.get(String(pItem.problem));
    const pPoints = pItem.points || doc?.points || 20;
    totalScore += pPoints;

    if (!doc || !pItem.code || !pItem.code.trim()) {
      pItem.passedTestCases = 0;
      pItem.totalTestCases = doc?.hiddenTestCases?.length || 0;
      pItem.verdict = 'not_attempted';
      pItem.earnedPoints = 0;
      continue;
    }

    const judgeOutcome = await evaluateJudgeForProblem(doc, pItem.code, pItem.language);
    pItem.passedTestCases = judgeOutcome.passedTestCases;
    pItem.totalTestCases = judgeOutcome.totalTestCases;
    pItem.verdict = judgeOutcome.verdict;
    pItem.errorMessage = judgeOutcome.errorMessage;

    if (judgeOutcome.totalTestCases > 0) {
      pItem.earnedPoints = Math.round(
        (judgeOutcome.passedTestCases / judgeOutcome.totalTestCases) * pPoints
      );
    } else {
      pItem.earnedPoints = 0;
    }

    earnedScore += pItem.earnedPoints;
  }

  const percentage = totalScore > 0 ? Math.round((earnedScore / totalScore) * 100) : 0;
  const passed = percentage >= (track.passingPercentage || 70);

  attempt.earnedScore = earnedScore;
  attempt.totalScore = totalScore;
  attempt.percentage = percentage;
  attempt.submittedAt = new Date();
  attempt.autoSubmitted = Boolean(autoSubmitted);

  let generatedCertificate = null;

  if (passed) {
    attempt.status = 'PASSED';
    attempt.nextRetryAt = null;
    generatedCertificate = await issueCertificateForAttempt(attempt, track, user);
    attempt.certificate = generatedCertificate._id;
  } else {
    attempt.status = 'FAILED';
    const cooldownHours = Number(track.cooldownHours ?? 24);
    attempt.nextRetryAt =
      cooldownHours > 0 ? new Date(Date.now() + cooldownHours * 60 * 60 * 1000) : null;
  }

  await attempt.save();
  return { attempt, certificate: generatedCertificate };
};

const pickQuestionsForTrack = async (track) => {
  // Fetch dedicated per-track questions first
  const [dedicatedMcqs, dedicatedCoding] = await Promise.all([
    CertifyQuestion.find({ track: track._id, kind: 'MCQ', isActive: true }).lean(),
    CertifyQuestion.find({ track: track._id, kind: 'CODING', isActive: true }).lean(),
  ]);

  // MCQs
  const mcqCount = Number(track.mcqConfig?.count ?? 0);
  let selectedMcqs = [];

  if (mcqCount > 0) {
    const pickedDedicated = shuffleArray(dedicatedMcqs)
      .slice(0, mcqCount)
      .map((m) => ({ ...m, _sourceModel: 'CertifyQuestion' }));
    selectedMcqs = [...pickedDedicated];

    const remaining = mcqCount - selectedMcqs.length;
    if (remaining > 0) {
      let globalPool = [];
      if (Array.isArray(track.mcqConfig?.mcqIds) && track.mcqConfig.mcqIds.length > 0) {
        globalPool = await MCQ.find({
          _id: { $in: track.mcqConfig.mcqIds },
          isActive: true,
        }).lean();
      } else if (
        (track.mcqConfig?.categories && track.mcqConfig.categories.length > 0) ||
        (track.mcqConfig?.difficulty && track.mcqConfig.difficulty.length > 0) ||
        dedicatedMcqs.length === 0
      ) {
        const mcqFilter = { isActive: true };
        if (track.mcqConfig?.categories?.length > 0) {
          mcqFilter.category = { $in: track.mcqConfig.categories };
        }
        if (track.mcqConfig?.difficulty?.length > 0) {
          mcqFilter.difficulty = { $in: track.mcqConfig.difficulty };
        }
        globalPool = await MCQ.find(mcqFilter).lean();
      }
      const pickedGlobal = shuffleArray(globalPool)
        .slice(0, remaining)
        .map((m) => ({ ...m, _sourceModel: 'MCQ' }));
      selectedMcqs.push(...pickedGlobal);
    }
  }

  // DSA / Coding Problems
  const dsaCount = Number(track.dsaConfig?.count ?? 0);
  let selectedProblems = [];

  if (dsaCount > 0) {
    const pickedDedicatedCoding = shuffleArray(dedicatedCoding)
      .slice(0, dsaCount)
      .map((p) => ({ ...p, _sourceModel: 'CertifyQuestion' }));
    selectedProblems = [...pickedDedicatedCoding];

    const remainingCoding = dsaCount - selectedProblems.length;
    if (remainingCoding > 0) {
      let globalPool = [];
      if (Array.isArray(track.dsaConfig?.problemIds) && track.dsaConfig.problemIds.length > 0) {
        globalPool = await Problem.find({
          _id: { $in: track.dsaConfig.problemIds },
          status: { $ne: 'archived' },
        }).lean();
      } else if (
        (track.dsaConfig?.difficulty && track.dsaConfig.difficulty.length > 0) ||
        dedicatedCoding.length === 0
      ) {
        const problemFilter = { status: 'published' };
        if (track.dsaConfig?.difficulty?.length > 0) {
          problemFilter.difficulty = { $in: track.dsaConfig.difficulty };
        }
        globalPool = await Problem.find(problemFilter).lean();
      }
      const pickedGlobalCoding = shuffleArray(globalPool)
        .slice(0, remainingCoding)
        .map((p) => ({ ...p, _sourceModel: 'problem' }));
      selectedProblems.push(...pickedGlobalCoding);
    }
  }

  return { selectedMcqs, selectedProblems };
};

const buildSanitizedAttemptPayload = async (attempt, track) => {
  const globalMcqIds = attempt.mcqQuestions
    .filter((q) => q.sourceModel !== 'CertifyQuestion')
    .map((q) => q.question);
  const customMcqIds = attempt.mcqQuestions
    .filter((q) => q.sourceModel === 'CertifyQuestion')
    .map((q) => q.question);

  const globalDsaIds = attempt.dsaQuestions
    .filter((p) => p.sourceModel !== 'CertifyQuestion')
    .map((p) => p.problem);
  const customDsaIds = attempt.dsaQuestions
    .filter((p) => p.sourceModel === 'CertifyQuestion')
    .map((p) => p.problem);

  const [globalMcqs, customMcqs, globalProblems, customProblems] = await Promise.all([
    globalMcqIds.length > 0
      ? MCQ.find({ _id: { $in: globalMcqIds } })
          .select('question options questionType category difficulty points')
          .lean()
      : [],
    customMcqIds.length > 0
      ? CertifyQuestion.find({ _id: { $in: customMcqIds } })
          .select('question options questionType difficulty points')
          .lean()
      : [],
    globalDsaIds.length > 0
      ? Problem.find({ _id: { $in: globalDsaIds } })
          .select(
            'title description difficulty constraints visibleTestCases startCode allowedLanguages timeLimit memoryLimit points'
          )
          .lean()
      : [],
    customDsaIds.length > 0
      ? CertifyQuestion.find({ _id: { $in: customDsaIds } })
          .select(
            'title description difficulty constraints visibleTestCases startCode allowedLanguages timeLimit memoryLimit points'
          )
          .lean()
      : [],
  ]);

  const mcqMap = new Map([
    ...globalMcqs.map((m) => [String(m._id), m]),
    ...customMcqs.map((m) => [String(m._id), m]),
  ]);
  const problemMap = new Map([
    ...globalProblems.map((p) => [String(p._id), p]),
    ...customProblems.map((p) => [String(p._id), p]),
  ]);

  return {
    attemptId: attempt._id,
    status: attempt.status,
    candidateName: attempt.candidateName,
    startedAt: attempt.startedAt,
    expiresAt: attempt.expiresAt,
    serverNow: new Date().toISOString(),
    tabSwitchCount: attempt.tabSwitchCount,
    track: {
      _id: track._id,
      slug: track.slug,
      title: track.title,
      category: track.category,
      level: track.level,
      durationMinutes: track.durationMinutes,
      passingPercentage: track.passingPercentage,
      maxTabSwitches: track.maxTabSwitches,
    },
    mcqQuestions: attempt.mcqQuestions.map((q) => {
      const doc = mcqMap.get(String(q.question));
      return {
        questionId: q.question,
        points: q.points,
        selectedOptions: q.selectedOptions || [],
        question: doc?.question || '',
        options: doc?.options || [],
        questionType: doc?.questionType || 'Single Select',
        category: doc?.category || '',
        difficulty: doc?.difficulty || 'Easy',
      };
    }),
    dsaQuestions: attempt.dsaQuestions.map((p) => {
      const doc = problemMap.get(String(p.problem));
      const allowedLangs = doc?.allowedLanguages || ['cpp', 'java', 'python'];
      return {
        problemId: p.problem,
        points: p.points,
        code: p.code || '',
        language: p.language || allowedLangs[0] || 'javascript',
        title: doc?.title || '',
        description: doc?.description || '',
        difficulty: doc?.difficulty || 'Easy',
        constraints: doc?.constraints || '',
        visibleTestCases: doc?.visibleTestCases || [],
        startCode: doc?.startCode || [],
        allowedLanguages: allowedLangs,
        timeLimit: doc?.timeLimit || 1000,
        memoryLimit: doc?.memoryLimit || 256,
      };
    }),
  };
};

/* -------------------------------------------------------------------------- */
/* Public & Student Controllers                                               */
/* -------------------------------------------------------------------------- */

exports.getTracks = async (req, res) => {
  try {
    const userId = await getOptionalUserId(req);

    const tracks = await CertificationTrack.find({ isActive: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();

    if (!userId) {
      return res.status(200).json({
        success: true,
        tracks: tracks.map((t) => ({
          ...t,
          userStatus: 'NOT_STARTED',
        })),
      });
    }

    const [certificates, attempts] = await Promise.all([
      Certificate.find({ user: userId, status: 'ACTIVE' }).lean(),
      CertificationAttempt.find({ user: userId }).sort({ createdAt: -1 }).lean(),
    ]);

    const certByTrack = new Map(certificates.map((c) => [String(c.track), c]));
    const latestAttemptByTrack = new Map();
    for (const att of attempts) {
      const key = String(att.track);
      if (!latestAttemptByTrack.has(key)) {
        latestAttemptByTrack.set(key, att);
      }
    }

    const now = new Date();
    const enriched = tracks.map((track) => {
      const key = String(track._id);
      const cert = certByTrack.get(key);
      if (cert) {
        return {
          ...track,
          userStatus: 'PASSED',
          certificateId: cert.certificateId,
          issuedAt: cert.issuedAt,
        };
      }

      const lastAttempt = latestAttemptByTrack.get(key);
      if (
        lastAttempt &&
        lastAttempt.status === 'IN_PROGRESS' &&
        new Date(lastAttempt.expiresAt) > now
      ) {
        return {
          ...track,
          userStatus: 'IN_PROGRESS',
          activeAttemptId: lastAttempt._id,
          expiresAt: lastAttempt.expiresAt,
        };
      }

      if (
        lastAttempt &&
        lastAttempt.status === 'FAILED' &&
        lastAttempt.nextRetryAt &&
        new Date(lastAttempt.nextRetryAt) > now
      ) {
        return {
          ...track,
          userStatus: 'FAILED_COOLDOWN',
          nextRetryAt: lastAttempt.nextRetryAt,
        };
      }

      return {
        ...track,
        userStatus: 'NOT_STARTED',
      };
    });

    return res.status(200).json({ success: true, tracks: enriched });
  } catch (err) {
    console.error('getTracks Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load certification tracks' });
  }
};

exports.getTrackBySlug = async (req, res) => {
  try {
    const track = await CertificationTrack.findOne({
      slug: req.params.slug.toLowerCase().trim(),
      isActive: true,
    }).lean();

    if (!track) {
      return res.status(404).json({ success: false, message: 'Certification track not found' });
    }

    return res.status(200).json({ success: true, track });
  } catch (err) {
    console.error('getTrackBySlug Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load track details' });
  }
};

exports.startTest = async (req, res) => {
  try {
    const user = req.result;
    const slug = String(req.params.slug || '').toLowerCase().trim();
    const { candidateName } = req.body || {};

    const track = await CertificationTrack.findOne({ slug, isActive: true });
    if (!track) {
      return res.status(404).json({ success: false, message: 'Certification track not found' });
    }

    const existingCert = await Certificate.findOne({
      user: user._id,
      track: track._id,
      status: 'ACTIVE',
    });
    if (existingCert) {
      return res.status(409).json({
        success: false,
        message: 'You are already certified for this track.',
        certificateId: existingCert.certificateId,
      });
    }

    const now = new Date();
    const activeAttempt = await CertificationAttempt.findOne({
      user: user._id,
      track: track._id,
      status: 'IN_PROGRESS',
    }).sort({ createdAt: -1 });

    if (activeAttempt) {
      if (new Date(activeAttempt.expiresAt) > now) {
        return res.status(200).json({
          success: true,
          resumed: true,
          attemptId: activeAttempt._id,
        });
      }
      // Expired unsubmitted attempt -> finalize it cleanly
      await evaluateAttempt(activeAttempt, track, user, true);
      if (activeAttempt.status === 'PASSED') {
        return res.status(200).json({
          success: true,
          completedOnExpiry: true,
          attemptId: activeAttempt._id,
        });
      }
    }

    const lastFailed = await CertificationAttempt.findOne({
      user: user._id,
      track: track._id,
      status: 'FAILED',
    }).sort({ createdAt: -1 });

    if (lastFailed?.nextRetryAt && new Date(lastFailed.nextRetryAt) > now) {
      return res.status(429).json({
        success: false,
        message: 'Cooldown active. Please wait before retaking this test.',
        nextRetryAt: lastFailed.nextRetryAt,
      });
    }

    const { selectedMcqs, selectedProblems } = await pickQuestionsForTrack(track);
    if (selectedMcqs.length === 0 && selectedProblems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active questions are configured for this certification track yet.',
      });
    }

    const cleanName = String(candidateName || '').trim();
    const displayName = cleanName || user.fullName || user.username;

    if (cleanName && !user.fullName) {
      await User.findByIdAndUpdate(user._id, { fullName: cleanName });
    }

    const expiresAt = new Date(now.getTime() + track.durationMinutes * 60 * 1000);

    const attempt = await CertificationAttempt.create({
      user: user._id,
      track: track._id,
      candidateName: displayName,
      status: 'IN_PROGRESS',
      mcqQuestions: selectedMcqs.map((m) => ({
        question: m._id,
        sourceModel: m._sourceModel || 'MCQ',
        points: m.points || 10,
        selectedOptions: [],
      })),
      dsaQuestions: selectedProblems.map((p) => {
        const defaultLang = p.allowedLanguages?.[0] || 'javascript';
        const starter =
          p.startCode?.find(
            (sc) => normalizeLanguage(sc.language) === normalizeLanguage(defaultLang)
          )?.initialCode || '';
        return {
          problem: p._id,
          sourceModel: p._sourceModel || 'problem',
          points: p.points || 20,
          code: starter,
          language: defaultLang,
        };
      }),
      startedAt: now,
      expiresAt,
    });

    return res.status(201).json({
      success: true,
      attemptId: attempt._id,
      expiresAt: attempt.expiresAt,
    });
  } catch (err) {
    console.error('startTest Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to start certification test' });
  }
};

exports.getAttempt = async (req, res) => {
  try {
    const user = req.result;
    const { attemptId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(attemptId)) {
      return res.status(400).json({ success: false, message: 'Invalid attempt ID' });
    }

    const attempt = await CertificationAttempt.findById(attemptId);
    if (!attempt || String(attempt.user) !== String(user._id)) {
      return res.status(404).json({ success: false, message: 'Attempt not found' });
    }

    const track = await CertificationTrack.findById(attempt.track);
    if (!track) {
      return res.status(404).json({ success: false, message: 'Track not found' });
    }

    if (attempt.status === 'IN_PROGRESS' && new Date() > new Date(attempt.expiresAt)) {
      await evaluateAttempt(attempt, track, user, true);
    }

    if (attempt.status !== 'IN_PROGRESS') {
      return res.status(200).json({
        success: true,
        finished: true,
        status: attempt.status,
        attemptId: attempt._id,
      });
    }

    const payload = await buildSanitizedAttemptPayload(attempt, track);
    return res.status(200).json({ success: true, attempt: payload });
  } catch (err) {
    console.error('getAttempt Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch test attempt' });
  }
};

exports.saveProgress = async (req, res) => {
  try {
    const user = req.result;
    const { attemptId } = req.params;
    const { mcqAnswers, dsaAnswers } = req.body || {};

    const attempt = await CertificationAttempt.findById(attemptId);
    if (!attempt || String(attempt.user) !== String(user._id)) {
      return res.status(404).json({ success: false, message: 'Attempt not found' });
    }

    if (attempt.status !== 'IN_PROGRESS') {
      return res.status(400).json({ success: false, message: 'Test attempt is already closed' });
    }

    const graceMs = 15 * 1000;
    if (Date.now() > new Date(attempt.expiresAt).getTime() + graceMs) {
      return res.status(400).json({ success: false, message: 'Test duration has expired' });
    }

    applyAnswerUpdates(attempt, mcqAnswers, dsaAnswers);
    await attempt.save();

    return res.status(200).json({ success: true, savedAt: new Date().toISOString() });
  } catch (err) {
    console.error('saveProgress Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to save progress' });
  }
};

exports.runSampleCode = async (req, res) => {
  try {
    const user = req.result;
    const { attemptId } = req.params;
    const { problemId, code, language } = req.body || {};

    if (!problemId || !code || !language) {
      return res.status(400).json({ success: false, message: 'problemId, code, and language are required' });
    }

    const attempt = await CertificationAttempt.findById(attemptId);
    if (!attempt || String(attempt.user) !== String(user._id)) {
      return res.status(404).json({ success: false, message: 'Attempt not found' });
    }

    if (attempt.status !== 'IN_PROGRESS') {
      return res.status(400).json({ success: false, message: 'Attempt is not active' });
    }

    const dsaEntry = attempt.dsaQuestions.find((p) => String(p.problem) === String(problemId));
    if (!dsaEntry) {
      return res.status(404).json({ success: false, message: 'Problem is not part of this test attempt' });
    }

    const normalizedLang = normalizeLanguage(language);
    dsaEntry.code = code;
    dsaEntry.language = normalizedLang;
    await attempt.save();

    const problem =
      dsaEntry.sourceModel === 'CertifyQuestion'
        ? await CertifyQuestion.findById(problemId).lean()
        : await Problem.findById(problemId).lean();
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    const visibleCases = problem.visibleTestCases || [];
    if (visibleCases.length === 0) {
      return res.status(400).json({ success: false, message: 'No sample test cases available' });
    }

    const languageId = getLanguageById(normalizedLang);
    const submissions = visibleCases.map((tc) => ({
      source_code: code,
      language_id: languageId,
      stdin: tc.input,
      expected_output: tc.output,
    }));

    const batchResponse = await submitBatch(submissions);
    const tokens = batchResponse.map((t) => t.token);
    const results = await submitToken(tokens);

    const formattedResults = results.map((test, idx) => {
      const expected = normalizeText(visibleCases[idx].output);
      const actual = normalizeText(test.stdout);
      const passed = test.status_id === 3 && actual === expected;
      return {
        testCase: idx + 1,
        input: visibleCases[idx].input,
        expectedOutput: visibleCases[idx].output,
        actualOutput: test.stdout || '',
        passed,
        statusId: test.status_id,
        error: test.stderr || test.compile_output || null,
        runtime: test.time,
      };
    });

    const allPassed = formattedResults.every((r) => r.passed);
    return res.status(200).json({
      success: allPassed,
      testCases: formattedResults,
    });
  } catch (err) {
    console.error('runSampleCode Error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Code execution failed' });
  }
};

exports.reportEvent = async (req, res) => {
  try {
    const user = req.result;
    const { attemptId } = req.params;
    const { type } = req.body || {};

    const attempt = await CertificationAttempt.findById(attemptId);
    if (!attempt || String(attempt.user) !== String(user._id)) {
      return res.status(404).json({ success: false, message: 'Attempt not found' });
    }

    if (attempt.status !== 'IN_PROGRESS') {
      return res.status(200).json({ success: true, tabSwitchCount: attempt.tabSwitchCount });
    }

    if (type === 'tab_switch') {
      attempt.tabSwitchCount += 1;
      await attempt.save();
    }

    return res.status(200).json({
      success: true,
      tabSwitchCount: attempt.tabSwitchCount,
    });
  } catch (err) {
    console.error('reportEvent Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to record event' });
  }
};

exports.submitTest = async (req, res) => {
  try {
    const user = req.result;
    const { attemptId } = req.params;
    const { mcqAnswers, dsaAnswers, autoSubmitted } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(attemptId)) {
      return res.status(400).json({ success: false, message: 'Invalid attempt ID' });
    }

    const existing = await CertificationAttempt.findById(attemptId);
    if (!existing || String(existing.user) !== String(user._id)) {
      return res.status(404).json({ success: false, message: 'Attempt not found' });
    }

    // Idempotent return if already evaluated
    if (existing.status === 'PASSED' || existing.status === 'FAILED') {
      const cert = existing.certificate
        ? await Certificate.findById(existing.certificate).lean()
        : null;
      return res.status(200).json({
        success: true,
        alreadySubmitted: true,
        status: existing.status,
        percentage: existing.percentage,
        certificate: cert,
      });
    }

    // Atomic lock so double submit cannot create duplicate certificates
    const lockedAttempt = await CertificationAttempt.findOneAndUpdate(
      { _id: attemptId, user: user._id, status: 'IN_PROGRESS' },
      { $set: { status: 'EVALUATING' } },
      { new: true }
    );

    if (!lockedAttempt) {
      return res.status(409).json({
        success: false,
        message: 'Submission is already being evaluated. Please wait.',
      });
    }

    const track = await CertificationTrack.findById(lockedAttempt.track);
    if (!track) {
      return res.status(404).json({ success: false, message: 'Certification track not found' });
    }

    applyAnswerUpdates(lockedAttempt, mcqAnswers, dsaAnswers);

    try {
      const { attempt, certificate } = await evaluateAttempt(
        lockedAttempt,
        track,
        user,
        Boolean(autoSubmitted)
      );

      return res.status(200).json({
        success: true,
        status: attempt.status,
        earnedScore: attempt.earnedScore,
        totalScore: attempt.totalScore,
        percentage: attempt.percentage,
        nextRetryAt: attempt.nextRetryAt,
        certificate,
      });
    } catch (evalErr) {
      // Revert lock if evaluation service (e.g. Judge0) failed transiently
      lockedAttempt.status = 'IN_PROGRESS';
      await lockedAttempt.save();
      throw evalErr;
    }
  } catch (err) {
    console.error('submitTest Error:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to evaluate certification test',
    });
  }
};

exports.getAttemptResult = async (req, res) => {
  try {
    const user = req.result;
    const { attemptId } = req.params;

    const attempt = await CertificationAttempt.findById(attemptId)
      .populate('track', 'title slug category level passingPercentage cooldownHours skillsCovered')
      .populate('certificate')
      .lean();

    if (!attempt || String(attempt.user) !== String(user._id)) {
      return res.status(404).json({ success: false, message: 'Result not found' });
    }

    if (attempt.status === 'IN_PROGRESS') {
      return res.status(400).json({ success: false, message: 'Attempt is still in progress' });
    }

    const mcqCorrectCount = attempt.mcqQuestions.filter((q) => q.isCorrect).length;
    const dsaSolvedCount = attempt.dsaQuestions.filter((p) => p.verdict === 'accepted').length;

    return res.status(200).json({
      success: true,
      result: {
        attemptId: attempt._id,
        status: attempt.status,
        candidateName: attempt.candidateName,
        earnedScore: attempt.earnedScore,
        totalScore: attempt.totalScore,
        percentage: attempt.percentage,
        passingPercentage: attempt.track?.passingPercentage || 70,
        submittedAt: attempt.submittedAt,
        autoSubmitted: attempt.autoSubmitted,
        nextRetryAt: attempt.nextRetryAt,
        mcqTotal: attempt.mcqQuestions.length,
        mcqCorrect: mcqCorrectCount,
        dsaTotal: attempt.dsaQuestions.length,
        dsaSolved: dsaSolvedCount,
        track: attempt.track,
        certificate: attempt.certificate || null,
      },
    });
  } catch (err) {
    console.error('getAttemptResult Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load result' });
  }
};

exports.getMyCertificates = async (req, res) => {
  try {
    const user = req.result;
    const certificates = await Certificate.find({ user: user._id })
      .sort({ issuedAt: -1 })
      .lean();

    return res.status(200).json({ success: true, certificates });
  } catch (err) {
    console.error('getMyCertificates Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load certificates' });
  }
};

exports.verifyCertificate = async (req, res) => {
  try {
    const certificateId = String(req.params.certificateId || '').toUpperCase().trim();
    if (!certificateId) {
      return res.status(400).json({ success: false, message: 'Certificate ID is required' });
    }

    const certificate = await Certificate.findOne({ certificateId }).lean();
    if (!certificate) {
      return res.status(404).json({
        success: false,
        valid: false,
        message: 'No certificate found with this ID.',
      });
    }

    return res.status(200).json({
      success: true,
      valid: certificate.status === 'ACTIVE',
      certificate,
    });
  } catch (err) {
    console.error('verifyCertificate Error:', err);
    return res.status(500).json({ success: false, message: 'Verification failed' });
  }
};

/* -------------------------------------------------------------------------- */
/* Admin Controllers                                                          */
/* -------------------------------------------------------------------------- */

exports.adminGetTracks = async (req, res) => {
  try {
    const tracks = await CertificationTrack.find()
      .sort({ order: 1, createdAt: -1 })
      .lean();

    const [stats, questionCounts] = await Promise.all([
      Certificate.aggregate([
        { $match: { status: 'ACTIVE' } },
        { $group: { _id: '$track', issuedCount: { $sum: 1 } } },
      ]),
      CertifyQuestion.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: { track: '$track', kind: '$kind' }, count: { $sum: 1 } } },
      ]),
    ]);
    const issuedMap = new Map(stats.map((s) => [String(s._id), s.issuedCount]));
    const dedicatedMcqMap = new Map();
    const dedicatedCodingMap = new Map();
    for (const qc of questionCounts) {
      const tId = String(qc._id.track);
      if (qc._id.kind === 'MCQ') dedicatedMcqMap.set(tId, qc.count);
      if (qc._id.kind === 'CODING') dedicatedCodingMap.set(tId, qc.count);
    }

    return res.status(200).json({
      success: true,
      tracks: tracks.map((t) => ({
        ...t,
        issuedCount: issuedMap.get(String(t._id)) || 0,
        dedicatedMcqCount: dedicatedMcqMap.get(String(t._id)) || 0,
        dedicatedCodingCount: dedicatedCodingMap.get(String(t._id)) || 0,
      })),
    });
  } catch (err) {
    console.error('adminGetTracks Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch tracks' });
  }
};

exports.adminGetTrackById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid track ID' });
    }

    const track = await CertificationTrack.findById(id).lean();
    if (!track) {
      return res.status(404).json({ success: false, message: 'Track not found' });
    }

    return res.status(200).json({ success: true, track });
  } catch (err) {
    console.error('adminGetTrackById Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load track' });
  }
};

exports.adminGetQuestionPools = async (req, res) => {
  try {
    const [mcqs, problems] = await Promise.all([
      MCQ.find({ isActive: true })
        .select('question category difficulty points questionType')
        .sort({ createdAt: -1 })
        .limit(200)
        .lean(),
      Problem.find({ status: { $ne: 'archived' } })
        .select('title difficulty points status tags')
        .sort({ createdAt: -1 })
        .limit(200)
        .lean(),
    ]);

    return res.status(200).json({ success: true, mcqs, problems });
  } catch (err) {
    console.error('adminGetQuestionPools Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load question pools' });
  }
};

exports.adminCreateTrack = async (req, res) => {
  try {
    const payload = { ...req.body, createdBy: req.result._id };

    if (!payload.slug && payload.title) {
      payload.slug = payload.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }

    const track = await CertificationTrack.create(payload);
    return res.status(201).json({ success: true, track });
  } catch (err) {
    console.error('adminCreateTrack Error:', err);
    const statusCode = err.code === 11000 ? 409 : 400;
    return res.status(statusCode).json({
      success: false,
      message: err.code === 11000 ? 'A track with this slug already exists' : err.message,
    });
  }
};

exports.adminUpdateTrack = async (req, res) => {
  try {
    const { id } = req.params;
    const track = await CertificationTrack.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!track) {
      return res.status(404).json({ success: false, message: 'Track not found' });
    }

    return res.status(200).json({ success: true, track });
  } catch (err) {
    console.error('adminUpdateTrack Error:', err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.adminDeleteTrack = async (req, res) => {
  try {
    const { id } = req.params;
    const track = await CertificationTrack.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!track) {
      return res.status(404).json({ success: false, message: 'Track not found' });
    }

    return res.status(200).json({ success: true, message: 'Track archived successfully', track });
  } catch (err) {
    console.error('adminDeleteTrack Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to archive track' });
  }
};

exports.adminRestoreTrack = async (req, res) => {
  try {
    const { id } = req.params;
    const track = await CertificationTrack.findByIdAndUpdate(
      id,
      { isActive: true },
      { new: true }
    );

    if (!track) {
      return res.status(404).json({ success: false, message: 'Track not found' });
    }

    return res.status(200).json({ success: true, message: 'Track restored successfully', track });
  } catch (err) {
    console.error('adminRestoreTrack Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to restore track' });
  }
};

exports.adminGetCertificates = async (req, res) => {
  try {
    const { search = '', status = 'all', page = 1, limit = 25 } = req.query;
    const filter = {};

    if (status === 'ACTIVE' || status === 'REVOKED') {
      filter.status = status;
    }

    const q = String(search).trim();
    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { certificateId: regex },
        { recipientName: regex },
        { username: regex },
        { trackTitle: regex },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 25));

    const [certificates, total] = await Promise.all([
      Certificate.find(filter)
        .sort({ issuedAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Certificate.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      certificates,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    });
  } catch (err) {
    console.error('adminGetCertificates Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch certificates' });
  }
};

exports.adminRevokeCertificate = async (req, res) => {
  try {
    const certificateId = String(req.params.certificateId || '').toUpperCase().trim();
    const { reason } = req.body || {};

    const certificate = await Certificate.findOneAndUpdate(
      { certificateId },
      { status: 'REVOKED', revokedReason: reason || 'Revoked by administrator' },
      { new: true }
    );

    if (!certificate) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    return res.status(200).json({ success: true, certificate });
  } catch (err) {
    console.error('adminRevokeCertificate Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to revoke certificate' });
  }
};

exports.adminRestoreCertificate = async (req, res) => {
  try {
    const certificateId = String(req.params.certificateId || '').toUpperCase().trim();

    const certificate = await Certificate.findOneAndUpdate(
      { certificateId },
      { status: 'ACTIVE', revokedReason: null },
      { new: true }
    );

    if (!certificate) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    return res.status(200).json({ success: true, certificate });
  } catch (err) {
    console.error('adminRestoreCertificate Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to restore certificate' });
  }
};

exports.adminGetAttempts = async (req, res) => {
  try {
    const { status = 'all', page = 1, limit = 25 } = req.query;
    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 25));

    const [attempts, total, passedCount, failedCount, activeCerts, totalTracks, activeTracks] =
      await Promise.all([
        CertificationAttempt.find(filter)
          .populate('user', 'username emailId')
          .populate('track', 'title slug category level passingPercentage')
          .populate('certificate', 'certificateId status')
          .sort({ createdAt: -1 })
          .skip((pageNum - 1) * limitNum)
          .limit(limitNum)
          .lean(),
        CertificationAttempt.countDocuments(filter),
        CertificationAttempt.countDocuments({ status: 'PASSED' }),
        CertificationAttempt.countDocuments({ status: 'FAILED' }),
        Certificate.countDocuments({ status: 'ACTIVE' }),
        CertificationTrack.countDocuments(),
        CertificationTrack.countDocuments({ isActive: true }),
      ]);

    const finishedTotal = passedCount + failedCount;
    const passRate = finishedTotal > 0 ? Math.round((passedCount / finishedTotal) * 100) : 0;

    return res.status(200).json({
      success: true,
      attempts,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      stats: {
        totalTracks,
        activeTracks,
        activeCertificates: activeCerts,
        passedAttempts: passedCount,
        failedAttempts: failedCount,
        passRate,
      },
    });
  } catch (err) {
    console.error('adminGetAttempts Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch attempts' });
  }
};

exports.adminGetTrackQuestions = async (req, res) => {
  try {
    const { trackId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(trackId)) {
      return res.status(400).json({ success: false, message: 'Invalid track ID' });
    }

    const track = await CertificationTrack.findById(trackId).lean();
    if (!track) {
      return res.status(404).json({ success: false, message: 'Track not found' });
    }

    const globalMcqIds = track.mcqConfig?.mcqIds || [];
    const globalProblemIds = track.dsaConfig?.problemIds || [];

    const [questions, linkedMcqs, linkedProblems] = await Promise.all([
      CertifyQuestion.find({ track: trackId }).sort({ createdAt: -1 }).lean(),
      globalMcqIds.length > 0
        ? MCQ.find({ _id: { $in: globalMcqIds } })
            .select('question category difficulty points questionType')
            .lean()
        : [],
      globalProblemIds.length > 0
        ? Problem.find({ _id: { $in: globalProblemIds } })
            .select('title difficulty points status')
            .lean()
        : [],
    ]);

    return res.status(200).json({
      success: true,
      track,
      questions,
      globalLinked: {
        mcqs: linkedMcqs,
        problems: linkedProblems,
      },
    });
  } catch (err) {
    console.error('adminGetTrackQuestions Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load track questions' });
  }
};

exports.adminAddTrackQuestion = async (req, res) => {
  try {
    const { trackId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(trackId)) {
      return res.status(400).json({ success: false, message: 'Invalid track ID' });
    }

    const track = await CertificationTrack.findById(trackId);
    if (!track) {
      return res.status(404).json({ success: false, message: 'Track not found' });
    }

    const body = req.body || {};
    const kind = body.kind === 'CODING' ? 'CODING' : 'MCQ';

    if (kind === 'MCQ') {
      const options = Array.isArray(body.options) ? body.options.map((o) => String(o).trim()) : [];
      const correctAnswer = Array.isArray(body.correctAnswer)
        ? body.correctAnswer.map(Number).filter((n) => !Number.isNaN(n) && n >= 0 && n <= 3)
        : [];

      if (!String(body.question || '').trim()) {
        return res.status(400).json({ success: false, message: 'Question text is required' });
      }
      if (options.length !== 4 || options.some((o) => !o)) {
        return res.status(400).json({ success: false, message: 'All 4 MCQ options are required' });
      }
      if (correctAnswer.length === 0) {
        return res
          .status(400)
          .json({ success: false, message: 'Please select at least one correct option' });
      }

      const created = await CertifyQuestion.create({
        track: track._id,
        kind: 'MCQ',
        question: String(body.question).trim(),
        questionType: body.questionType === 'Multi Select' ? 'Multi Select' : 'Single Select',
        options,
        correctAnswer,
        difficulty: body.difficulty || 'Basic',
        points: Number(body.points) || 10,
        explanation: String(body.explanation || '').trim(),
        isActive: body.isActive !== false,
        createdBy: req.result._id,
      });

      if (!track.mcqConfig || Number(track.mcqConfig.count || 0) === 0) {
        track.mcqConfig = {
          ...(track.mcqConfig?.toObject?.() || track.mcqConfig || {}),
          count: 1,
        };
        await track.save();
      }

      return res.status(201).json({ success: true, question: created });
    }

    // CODING question validation
    if (!String(body.title || '').trim() || !String(body.description || '').trim()) {
      return res
        .status(400)
        .json({ success: false, message: 'Coding problem title and description are required' });
    }

    const visibleTestCases = Array.isArray(body.visibleTestCases)
      ? body.visibleTestCases.filter((tc) => String(tc.output ?? '').trim() !== '')
      : [];
    const hiddenTestCases = Array.isArray(body.hiddenTestCases)
      ? body.hiddenTestCases.filter((tc) => String(tc.output ?? '').trim() !== '')
      : [];

    if (visibleTestCases.length === 0 && hiddenTestCases.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide at least one sample or hidden test case with expected output',
      });
    }

    const created = await CertifyQuestion.create({
      track: track._id,
      kind: 'CODING',
      title: String(body.title).trim(),
      description: String(body.description).trim(),
      constraints: String(body.constraints || '').trim(),
      allowedLanguages:
        Array.isArray(body.allowedLanguages) && body.allowedLanguages.length > 0
          ? body.allowedLanguages
          : ['python', 'javascript', 'cpp', 'java'],
      visibleTestCases,
      hiddenTestCases,
      startCode: Array.isArray(body.startCode) ? body.startCode : [],
      difficulty: body.difficulty || 'Easy',
      points: Number(body.points) || 20,
      explanation: String(body.explanation || '').trim(),
      isActive: body.isActive !== false,
      createdBy: req.result._id,
    });

    if (!track.dsaConfig || Number(track.dsaConfig.count || 0) === 0) {
      track.dsaConfig = {
        ...(track.dsaConfig?.toObject?.() || track.dsaConfig || {}),
        count: 1,
      };
      await track.save();
    }

    return res.status(201).json({ success: true, question: created });
  } catch (err) {
    console.error('adminAddTrackQuestion Error:', err);
    return res.status(400).json({ success: false, message: err.message || 'Failed to add question' });
  }
};

exports.adminUpdateTrackQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(400).json({ success: false, message: 'Invalid question ID' });
    }

    const existing = await CertifyQuestion.findById(questionId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const body = req.body || {};
    if (existing.kind === 'MCQ') {
      if (typeof body.question === 'string') existing.question = body.question.trim();
      if (body.questionType) existing.questionType = body.questionType;
      if (Array.isArray(body.options) && body.options.length === 4) {
        existing.options = body.options.map((o) => String(o).trim());
      }
      if (Array.isArray(body.correctAnswer) && body.correctAnswer.length > 0) {
        existing.correctAnswer = body.correctAnswer.map(Number);
      }
    } else {
      if (typeof body.title === 'string') existing.title = body.title.trim();
      if (typeof body.description === 'string') existing.description = body.description.trim();
      if (typeof body.constraints === 'string') existing.constraints = body.constraints.trim();
      if (Array.isArray(body.allowedLanguages) && body.allowedLanguages.length > 0) {
        existing.allowedLanguages = body.allowedLanguages;
      }
      if (Array.isArray(body.visibleTestCases)) existing.visibleTestCases = body.visibleTestCases;
      if (Array.isArray(body.hiddenTestCases)) existing.hiddenTestCases = body.hiddenTestCases;
      if (Array.isArray(body.startCode)) existing.startCode = body.startCode;
    }

    if (body.difficulty) existing.difficulty = body.difficulty;
    if (body.points !== undefined) existing.points = Number(body.points) || existing.points;
    if (typeof body.explanation === 'string') existing.explanation = body.explanation.trim();
    if (typeof body.isActive === 'boolean') existing.isActive = body.isActive;

    await existing.save();
    return res.status(200).json({ success: true, question: existing });
  } catch (err) {
    console.error('adminUpdateTrackQuestion Error:', err);
    return res.status(400).json({ success: false, message: err.message || 'Failed to update question' });
  }
};

exports.adminDeleteTrackQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(400).json({ success: false, message: 'Invalid question ID' });
    }

    const deleted = await CertifyQuestion.findByIdAndDelete(questionId);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    return res.status(200).json({ success: true, message: 'Question removed from track' });
  } catch (err) {
    console.error('adminDeleteTrackQuestion Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to remove question' });
  }
};

exports.adminUnlinkGlobalQuestion = async (req, res) => {
  try {
    const { trackId } = req.params;
    const { type, questionId } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(trackId) || !questionId) {
      return res.status(400).json({ success: false, message: 'trackId and questionId are required' });
    }

    const pullField = type === 'CODING' ? 'dsaConfig.problemIds' : 'mcqConfig.mcqIds';
    const track = await CertificationTrack.findByIdAndUpdate(
      trackId,
      { $pull: { [pullField]: questionId } },
      { new: true }
    );

    if (!track) {
      return res.status(404).json({ success: false, message: 'Track not found' });
    }

    return res.status(200).json({ success: true, track });
  } catch (err) {
    console.error('adminUnlinkGlobalQuestion Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to unlink question' });
  }
};

exports.adminParseTrackPdf = async (req, res) => {
  try {
    const { trackId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(trackId)) {
      return res.status(400).json({ success: false, message: 'Invalid track ID' });
    }

    const track = await CertificationTrack.findById(trackId).lean();
    if (!track) {
      return res.status(404).json({ success: false, message: 'Track not found' });
    }

    const extractedText = String(req.body?.extractedText || '').trim();
    const kindHint = String(req.body?.kindHint || 'AUTO').toUpperCase();
    const pdfBuffer = req.file?.buffer || null;

    if (!extractedText && !pdfBuffer) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF file or provide extracted text to parse.',
      });
    }

    const { questions, parserUsed } = await parsePdfQuestions({
      pdfBuffer,
      extractedText,
      kindHint,
    });

    return res.status(200).json({
      success: true,
      parserUsed,
      count: questions.length,
      questions,
      aiAvailable: Boolean(process.env.GEMINI_KEY),
    });
  } catch (err) {
    console.error('adminParseTrackPdf Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to parse PDF questions' });
  }
};

exports.adminBulkAddTrackQuestions = async (req, res) => {
  try {
    const { trackId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(trackId)) {
      return res.status(400).json({ success: false, message: 'Invalid track ID' });
    }

    const track = await CertificationTrack.findById(trackId);
    if (!track) {
      return res.status(404).json({ success: false, message: 'Track not found' });
    }

    const incoming = Array.isArray(req.body?.questions) ? req.body.questions : [];
    if (incoming.length === 0) {
      return res.status(400).json({ success: false, message: 'No questions provided to import' });
    }

    const docsToInsert = [];
    const errors = [];
    let addedMcqCount = 0;
    let addedCodingCount = 0;

    incoming.forEach((item, idx) => {
      const kind = item.kind === 'CODING' ? 'CODING' : 'MCQ';

      if (kind === 'MCQ') {
        const questionText = String(item.question || '').trim();
        const options = Array.isArray(item.options)
          ? item.options.map((o) => String(o).trim()).slice(0, 4)
          : [];
        const correctAnswer = Array.isArray(item.correctAnswer)
          ? item.correctAnswer.map(Number).filter((n) => !Number.isNaN(n) && n >= 0 && n <= 3)
          : [];

        if (!questionText || options.length !== 4 || options.some((o) => !o) || correctAnswer.length === 0) {
          errors.push(`Question #${idx + 1}: Requires question text, 4 non-empty options, and a correct answer.`);
          return;
        }

        docsToInsert.push({
          track: track._id,
          kind: 'MCQ',
          question: questionText,
          questionType:
            item.questionType === 'Multi Select' || correctAnswer.length > 1
              ? 'Multi Select'
              : 'Single Select',
          options,
          correctAnswer,
          difficulty: item.difficulty || 'Basic',
          points: Number(item.points) || 10,
          explanation: String(item.explanation || '').trim(),
          isActive: item.isActive !== false,
          createdBy: req.result._id,
        });
        addedMcqCount++;
      } else {
        const title = String(item.title || '').trim();
        const description = String(item.description || '').trim();
        const visibleTestCases = Array.isArray(item.visibleTestCases)
          ? item.visibleTestCases.filter((tc) => String(tc.output ?? '').trim() !== '')
          : [];
        const hiddenTestCases = Array.isArray(item.hiddenTestCases)
          ? item.hiddenTestCases.filter((tc) => String(tc.output ?? '').trim() !== '')
          : [];

        if (!title || !description || (visibleTestCases.length === 0 && hiddenTestCases.length === 0)) {
          errors.push(
            `Coding Question #${idx + 1}: Requires title, description, and at least one test case with expected output.`
          );
          return;
        }

        docsToInsert.push({
          track: track._id,
          kind: 'CODING',
          title,
          description,
          constraints: String(item.constraints || '').trim(),
          allowedLanguages:
            Array.isArray(item.allowedLanguages) && item.allowedLanguages.length > 0
              ? item.allowedLanguages
              : ['python', 'javascript', 'cpp', 'java'],
          visibleTestCases,
          hiddenTestCases:
            hiddenTestCases.length > 0
              ? hiddenTestCases
              : visibleTestCases.map((tc) => ({ input: tc.input || '', output: tc.output })),
          startCode: Array.isArray(item.startCode) ? item.startCode : [],
          difficulty: item.difficulty || 'Easy',
          points: Number(item.points) || 20,
          explanation: String(item.explanation || '').trim(),
          isActive: item.isActive !== false,
          createdBy: req.result._id,
        });
        addedCodingCount++;
      }
    });

    if (docsToInsert.length === 0) {
      return res.status(400).json({
        success: false,
        message: errors[0] || 'No valid questions found to import',
        errors,
      });
    }

    const inserted = await CertifyQuestion.insertMany(docsToInsert);

    let trackUpdated = false;
    if (addedMcqCount > 0 && Number(track.mcqConfig?.count || 0) === 0) {
      track.mcqConfig = {
        ...(track.mcqConfig?.toObject?.() || track.mcqConfig || {}),
        count: Math.min(5, addedMcqCount),
      };
      trackUpdated = true;
    }
    if (addedCodingCount > 0 && Number(track.dsaConfig?.count || 0) === 0) {
      track.dsaConfig = {
        ...(track.dsaConfig?.toObject?.() || track.dsaConfig || {}),
        count: 1,
      };
      trackUpdated = true;
    }
    if (trackUpdated) {
      await track.save();
    }

    return res.status(201).json({
      success: true,
      importedCount: inserted.length,
      skippedCount: errors.length,
      errors,
      questions: inserted,
    });
  } catch (err) {
    console.error('adminBulkAddTrackQuestions Error:', err);
    return res.status(400).json({ success: false, message: err.message || 'Bulk import failed' });
  }
};
