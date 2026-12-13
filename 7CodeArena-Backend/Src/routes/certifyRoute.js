const express = require('express');
const multer = require('multer');
const certifyRouter = express.Router();

const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === 'application/pdf' ||
      file.originalname?.toLowerCase().endsWith('.pdf')
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

const certifyController = require('../controllers/certifyController');
const userMiddleware = require('../middlewares/userMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');
const requirePermission = require('../middlewares/requirePermissionMiddleware');
const submitCodeRateLimiter = require('../middlewares/submitCodeRateLimiter');
const { PERMISSIONS } = require('../config/permissions');

/* -------------------------------------------------------------------------- */
/* Public & Optional-Auth Catalog + Verification                              */
/* -------------------------------------------------------------------------- */
certifyRouter.get('/tracks', certifyController.getTracks);
certifyRouter.get('/tracks/:slug', certifyController.getTrackBySlug);
certifyRouter.get('/verify/:certificateId', certifyController.verifyCertificate);

/* -------------------------------------------------------------------------- */
/* Student Test Runner & Certificates                                         */
/* -------------------------------------------------------------------------- */
certifyRouter.post('/start/:slug', userMiddleware, certifyController.startTest);
certifyRouter.get('/attempt/:attemptId', userMiddleware, certifyController.getAttempt);
certifyRouter.patch('/attempt/:attemptId/save', userMiddleware, certifyController.saveProgress);
certifyRouter.post(
  '/attempt/:attemptId/run-code',
  userMiddleware,
  submitCodeRateLimiter,
  certifyController.runSampleCode
);
certifyRouter.post('/attempt/:attemptId/event', userMiddleware, certifyController.reportEvent);
certifyRouter.post('/attempt/:attemptId/submit', userMiddleware, certifyController.submitTest);
certifyRouter.get('/attempt/:attemptId/result', userMiddleware, certifyController.getAttemptResult);
certifyRouter.get('/my-certificates', userMiddleware, certifyController.getMyCertificates);

/* -------------------------------------------------------------------------- */
/* Admin Management Routes (RBAC Protected)                                   */
/* -------------------------------------------------------------------------- */
certifyRouter.get(
  '/admin/tracks',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_READ),
  certifyController.adminGetTracks
);
certifyRouter.get(
  '/admin/tracks/:id',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_READ),
  certifyController.adminGetTrackById
);
certifyRouter.get(
  '/admin/question-pools',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_READ),
  certifyController.adminGetQuestionPools
);
certifyRouter.post(
  '/admin/tracks',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_CREATE),
  certifyController.adminCreateTrack
);
certifyRouter.put(
  '/admin/tracks/:id',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_UPDATE),
  certifyController.adminUpdateTrack
);
certifyRouter.delete(
  '/admin/tracks/:id',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_DELETE),
  certifyController.adminDeleteTrack
);
certifyRouter.patch(
  '/admin/tracks/:id/restore',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_UPDATE),
  certifyController.adminRestoreTrack
);
certifyRouter.get(
  '/admin/certificates',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_READ),
  certifyController.adminGetCertificates
);
certifyRouter.patch(
  '/admin/certificates/:certificateId/revoke',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_UPDATE),
  certifyController.adminRevokeCertificate
);
certifyRouter.patch(
  '/admin/certificates/:certificateId/restore',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_UPDATE),
  certifyController.adminRestoreCertificate
);
certifyRouter.get(
  '/admin/attempts',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_READ),
  certifyController.adminGetAttempts
);
certifyRouter.get(
  '/admin/tracks/:trackId/questions',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_READ),
  certifyController.adminGetTrackQuestions
);
certifyRouter.post(
  '/admin/tracks/:trackId/questions',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_CREATE),
  certifyController.adminAddTrackQuestion
);
certifyRouter.put(
  '/admin/questions/:questionId',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_UPDATE),
  certifyController.adminUpdateTrackQuestion
);
certifyRouter.delete(
  '/admin/questions/:questionId',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_DELETE),
  certifyController.adminDeleteTrackQuestion
);
certifyRouter.delete(
  '/admin/tracks/:trackId/unlink-question',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_UPDATE),
  certifyController.adminUnlinkGlobalQuestion
);
certifyRouter.post(
  '/admin/tracks/:trackId/parse-pdf',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_CREATE),
  pdfUpload.single('pdf'),
  certifyController.adminParseTrackPdf
);
certifyRouter.post(
  '/admin/tracks/:trackId/questions/bulk',
  adminMiddleware,
  requirePermission(PERMISSIONS.CERTIFY_CREATE),
  certifyController.adminBulkAddTrackQuestions
);

module.exports = certifyRouter;
