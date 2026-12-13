const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;

const Job = require("../models/jobModel");
const JobApplication = require("../models/jobApplicationModel");
const User = require("../models/userModel");
const JobEligibilityCode = require("../models/jobEligibilityCodeModel");

// ============================================================
// CONSTANTS
// ============================================================

const MAX_RESUME_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2 MB

const ALLOWED_RESUME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const ALLOWED_PHOTO_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

const ALLOWED_STATUSES = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Selected",
  "Rejected",
  "Withdrawn",
];

// Cloudinary folders
const JOB_APPLICATION_RESUME_FOLDER = "job-applications/resumes";
const JOB_APPLICATION_PHOTO_FOLDER = "job-applications/photos";

// ============================================================
// ERROR HELPER
// ============================================================

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// ============================================================
// OBJECT ID VALIDATION
// ============================================================

const validateObjectId = (id, fieldName = "ID") => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    throw createError(`Invalid ${fieldName}.`, 400);
  }

  return true;
};

// ============================================================
// BOOLEAN PARSER
// ============================================================

const parseBoolean = (value) => {
  if (
    value === true ||
    value === "true" ||
    value === "1" ||
    value === 1
  ) {
    return true;
  }

  if (
    value === false ||
    value === "false" ||
    value === "0" ||
    value === 0
  ) {
    return false;
  }

  return null;
};

// ============================================================
// FILE HELPER
// ============================================================

const getUploadedFile = (
  files,
  fieldName,
  singleFile = null
) => {
  // upload.single()
  if (
    singleFile &&
    singleFile.fieldname === fieldName
  ) {
    return singleFile;
  }

  // No files
  if (!files) {
    return null;
  }

  // upload.fields()
  if (Array.isArray(files[fieldName])) {
    return files[fieldName][0] || null;
  }

  // upload.any() / custom structure
  if (files[fieldName]) {
    return files[fieldName];
  }

  return null;
};

// ============================================================
// RESUME VALIDATION
// ============================================================

const validateResume = (file) => {
  if (!file) {
    throw createError(
      "Resume is required.",
      400
    );
  }

  if (!file.buffer) {
    throw createError(
      "Resume file data is missing.",
      400
    );
  }

  if (file.size > MAX_RESUME_SIZE) {
    throw createError(
      "Resume must be less than or equal to 5 MB.",
      400
    );
  }

  if (
    !ALLOWED_RESUME_TYPES.includes(
      file.mimetype
    )
  ) {
    throw createError(
      "Invalid resume format. Please upload PDF, DOC, or DOCX.",
      400
    );
  }

  return true;
};

// ============================================================
// CURRENT PHOTO VALIDATION
// ============================================================

const validateCurrentPhoto = (file) => {
  if (!file) {
    throw createError(
      "Current photo is required.",
      400
    );
  }

  if (!file.buffer) {
    throw createError(
      "Current photo file data is missing.",
      400
    );
  }

  if (file.size > MAX_PHOTO_SIZE) {
    throw createError(
      "Current photo must be less than or equal to 2 MB.",
      400
    );
  }

  if (
    !ALLOWED_PHOTO_TYPES.includes(
      file.mimetype
    )
  ) {
    throw createError(
      "Invalid photo format. Please upload JPG, JPEG, PNG, or WEBP.",
      400
    );
  }

  return true;
};

// ============================================================
// APPLICATION DATA VALIDATION
// ============================================================

const validateApplicationData = (data) => {
  if (!data || typeof data !== "object") {
    throw createError(
      "Application data is required.",
      400
    );
  }

  const {
    jobId,
    fullName,
    email,
    phone,
    college,
    course,
    branch,
    graduationYear,
    cgpa,
    aadhaarNumber,
    isAppearingStudent,
    instagramUsername,
    socialLinkedin,
    joinedWhatsappChannel,
  } = data;

  // ==========================================================
  // JOB ID
  // ==========================================================

  validateObjectId(
    jobId,
    "Job ID"
  );

  // ==========================================================
  // REQUIRED FIELDS
  // ==========================================================

  if (!fullName?.trim()) {
    throw createError(
      "Full name is required."
    );
  }

  if (!email?.trim()) {
    throw createError(
      "Email is required."
    );
  }

  if (!phone?.trim()) {
    throw createError(
      "Phone number is required."
    );
  }

  if (!college?.trim()) {
    throw createError(
      "College / University is required."
    );
  }

  if (!course?.trim()) {
    throw createError(
      "Course is required."
    );
  }

  if (!branch?.trim()) {
    throw createError(
      "Branch is required."
    );
  }

  if (
    graduationYear === undefined ||
    graduationYear === null ||
    graduationYear === ""
  ) {
    throw createError(
      "Graduation year is required."
    );
  }

  if (
    cgpa === undefined ||
    cgpa === null ||
    cgpa === ""
  ) {
    throw createError(
      "CGPA is required."
    );
  }

  if (!aadhaarNumber?.trim()) {
    throw createError(
      "Aadhaar number is required."
    );
  }

  if (
    isAppearingStudent === undefined ||
    isAppearingStudent === null ||
    isAppearingStudent === ""
  ) {
    throw createError(
      "Please select whether you are an appearing student."
    );
  }

  if (!instagramUsername?.trim()) {
    throw createError(
      "Instagram username is required."
    );
  }

  if (!socialLinkedin?.trim()) {
    throw createError(
      "LinkedIn profile is required."
    );
  }

  // ==========================================================
  // EMAIL
  // ==========================================================

  const emailRegex =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (
    !emailRegex.test(
      email.trim()
    )
  ) {
    throw createError(
      "Please enter a valid email address."
    );
  }

  // ==========================================================
  // APPEARING STUDENT
  // ==========================================================

  const normalizedAppearing =
    String(isAppearingStudent)
      .trim()
      .toLowerCase();

  if (
    !["yes", "no"].includes(
      normalizedAppearing
    )
  ) {
    throw createError(
      "Are you an appearing student? must be Yes or No."
    );
  }

  // ==========================================================
  // AADHAAR
  // ==========================================================

  const normalizedAadhaar =
    String(aadhaarNumber).trim();

  if (
    !/^\d{12}$/.test(
      normalizedAadhaar
    )
  ) {
    throw createError(
      "Aadhaar number must contain exactly 12 digits."
    );
  }

  // ==========================================================
  // CGPA
  // ==========================================================

  const numericCgpa =
    Number(cgpa);

  if (
    Number.isNaN(numericCgpa) ||
    numericCgpa < 0 ||
    numericCgpa > 10
  ) {
    throw createError(
      "CGPA must be between 0 and 10."
    );
  }

  // ==========================================================
  // GRADUATION YEAR
  // ==========================================================

  const numericGraduationYear =
    Number(graduationYear);

  if (
    Number.isNaN(
      numericGraduationYear
    ) ||
    numericGraduationYear < 2000 ||
    numericGraduationYear > 2100
  ) {
    throw createError(
      "Please enter a valid graduation year."
    );
  }

  // ==========================================================
  // WHATSAPP
  // ==========================================================

  const whatsappJoined =
    parseBoolean(
      joinedWhatsappChannel
    );

  if (whatsappJoined !== true) {
    throw createError(
      "You must join the 7CodeArena WhatsApp Channel before applying."
    );
  }

  // ==========================================================
  // NORMALIZED DATA
  // ==========================================================

  return {
    jobId,

    fullName:
      fullName.trim(),

    email:
      email.trim().toLowerCase(),

    phone:
      phone.trim(),

    college:
      college.trim(),

    course:
      course.trim(),

    branch:
      branch.trim(),

    cgpa:
      numericCgpa,

    graduationYear:
      numericGraduationYear,

    aadhaarNumber:
      normalizedAadhaar,

    isAppearingStudent:
      normalizedAppearing,

    instagramUsername:
      instagramUsername.trim(),

    socialLinkedin:
      socialLinkedin.trim(),

    joinedWhatsappChannel:
      true,
  };
};

// ============================================================
// VALIDATE JOB
// ============================================================

const validateJob = async (jobId) => {
  validateObjectId(
    jobId,
    "Job ID"
  );

  const job =
    await Job.findById(jobId);

  if (!job) {
    throw createError(
      "Job not found.",
      404
    );
  }

  if (
    job.isActive === false ||
    job.isOpen === false
  ) {
    throw createError(
      "This job is no longer accepting applications.",
      400
    );
  }

  if (
    job.applicationDeadline &&
    new Date(
      job.applicationDeadline
    ) < new Date()
  ) {
    throw createError(
      "The application deadline for this job has passed.",
      400
    );
  }

  return job;
};

// ============================================================
// DUPLICATE APPLICATION
// ============================================================

const checkDuplicateApplication = async (
  applicantId,
  jobId
) => {
  validateObjectId(
    applicantId,
    "Applicant ID"
  );

  validateObjectId(
    jobId,
    "Job ID"
  );

  return await JobApplication.findOne({
    applicant: applicantId,
    job: jobId,
  });
};

// ============================================================
// GET BATTLE ARENA LEVEL
// ============================================================

const getBattleArenaLevel = (user) => {
  if (!user) {
    return 0;
  }

  return Number(
    user.battleArenaLevel ??
      user.battleArena?.level ??
      user.level ??
      0
  );
};

// ============================================================
// VALIDATE ELIGIBILITY CODE
// ============================================================

const validateEligibilityCode = async ({
  code,
  jobId,
  applicantId,
}) => {
  if (!code?.trim()) {
    return {
      valid: false,
      bypassed: false,
      eligibilityCode: "",
      eligibilityCodeDocument: null,
    };
  }

  validateObjectId(
    jobId,
    "Job ID"
  );

  validateObjectId(
    applicantId,
    "Applicant ID"
  );

  if (!JobEligibilityCode) {
    throw createError(
      "Eligibility code system is not configured.",
      500
    );
  }

  const normalizedCode =
    code.trim().toUpperCase();

  const eligibilityCode =
    await JobEligibilityCode.findOne({
      code: normalizedCode,
      job: jobId,
    });

  if (!eligibilityCode) {
    throw createError(
      "Invalid eligibility code.",
      400
    );
  }

  // ==========================================================
  // ACTIVE
  // ==========================================================

  if (
    eligibilityCode.isActive === false
  ) {
    throw createError(
      "This eligibility code is inactive.",
      400
    );
  }

  // ==========================================================
  // EXPIRY
  // ==========================================================

  if (
    eligibilityCode.expiresAt &&
    new Date(
      eligibilityCode.expiresAt
    ) < new Date()
  ) {
    throw createError(
      "This eligibility code has expired.",
      400
    );
  }

  // ==========================================================
  // MAX USES
  // ==========================================================

  if (
    eligibilityCode.maxUses !==
      undefined &&
    eligibilityCode.maxUses !== null &&
    Number(
      eligibilityCode.usedCount || 0
    ) >=
      Number(
        eligibilityCode.maxUses
      )
  ) {
    throw createError(
      "This eligibility code has reached its usage limit.",
      400
    );
  }

  // ==========================================================
  // USER ASSIGNMENT
  // ==========================================================

  if (
    eligibilityCode.issuedTo &&
    String(
      eligibilityCode.issuedTo
    ) !== String(applicantId)
  ) {
    throw createError(
      "This eligibility code is not assigned to your account.",
      403
    );
  }

  return {
    valid: true,
    bypassed: true,
    eligibilityCode:
      normalizedCode,
    eligibilityCodeDocument:
      eligibilityCode,
  };
};

// ============================================================
// CONSUME ELIGIBILITY CODE
// ============================================================

const consumeEligibilityCode = async ({
  eligibilityCodeDocument,
  applicantId,
  session,
}) => {
  if (!eligibilityCodeDocument) {
    return null;
  }

  const update = {
    $inc: {
      usedCount: 1,
    },
  };

  if (
    Array.isArray(
      eligibilityCodeDocument.usedBy
    )
  ) {
    update.$push = {
      usedBy: {
        user: applicantId,
        usedAt: new Date(),
      },
    };
  }

  return await JobEligibilityCode.findByIdAndUpdate(
    eligibilityCodeDocument._id,
    update,
    {
      session,
      new: true,
    }
  );
};

// ============================================================
// CLOUDINARY BUFFER UPLOAD HELPER
// ============================================================

const uploadBufferToCloudinary = (
  buffer,
  options = {}
) => {
  if (!buffer) {
    return Promise.reject(
      createError(
        "File buffer is missing.",
        400
      )
    );
  }

  return new Promise(
    (resolve, reject) => {
      const uploadStream =
        cloudinary.uploader.upload_stream(
          options,
          (error, result) => {
            if (error) {
              return reject(error);
            }

            resolve(result);
          }
        );

      uploadStream.end(buffer);
    }
  );
};

// ============================================================
// UPLOAD RESUME TO CLOUDINARY
// ============================================================

const uploadResumeToCloudinary = async (
  file
) => {
  if (!file) {
    throw createError(
      "Resume is required.",
      400
    );
  }

  if (!file.buffer) {
    throw createError(
      "Resume file data is missing.",
      400
    );
  }

  try {
    const result =
      await uploadBufferToCloudinary(
        file.buffer,
        {
          folder:
            JOB_APPLICATION_RESUME_FOLDER,

          resource_type:
            "raw",

          use_filename:
            true,

          unique_filename:
            true,

          overwrite:
            false,
        }
      );

    if (
      !result ||
      !result.secure_url ||
      !result.public_id
    ) {
      throw createError(
        "Cloudinary did not return valid resume information.",
        500
      );
    }

    return result;
  } catch (error) {
    console.error(
      "Cloudinary Resume Upload Error:",
      error
    );

    if (error.statusCode) {
      throw error;
    }

    throw createError(
      "Failed to upload resume. Please try again.",
      500
    );
  }
};

// ============================================================
// UPLOAD CURRENT PHOTO TO CLOUDINARY
// ============================================================

const uploadCurrentPhotoToCloudinary = async (
  file
) => {
  if (!file) {
    throw createError(
      "Current photo is required.",
      400
    );
  }

  if (!file.buffer) {
    throw createError(
      "Current photo file data is missing.",
      400
    );
  }

  try {
    const result =
      await uploadBufferToCloudinary(
        file.buffer,
        {
          folder:
            JOB_APPLICATION_PHOTO_FOLDER,

          resource_type:
            "image",

          width: 800,

          height: 800,

          crop: "limit",

          quality: "auto",

          fetch_format: "auto",
        }
      );

    if (
      !result ||
      !result.secure_url ||
      !result.public_id
    ) {
      throw createError(
        "Cloudinary did not return valid photo information.",
        500
      );
    }

    return result;
  } catch (error) {
    console.error(
      "Cloudinary Current Photo Upload Error:",
      error
    );

    if (error.statusCode) {
      throw error;
    }

    throw createError(
      "Failed to upload current photo. Please try again.",
      500
    );
  }
};

// ============================================================
// DELETE CLOUDINARY RESUME
// ============================================================

const deleteCloudinaryResume = async (
  publicId
) => {
  if (!publicId) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(
      publicId,
      {
        resource_type: "raw",
      }
    );
  } catch (error) {
    console.warn(
      "Cloudinary resume cleanup failed:",
      error.message
    );
  }
};

// ============================================================
// DELETE CLOUDINARY PHOTO
// ============================================================

const deleteCloudinaryPhoto = async (
  publicId
) => {
  if (!publicId) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(
      publicId,
      {
        resource_type: "image",
      }
    );
  } catch (error) {
    console.warn(
      "Cloudinary photo cleanup failed:",
      error.message
    );
  }
};

// ============================================================
// DELETE APPLICATION FILES FROM CLOUDINARY
// ============================================================

const deleteApplicationFiles = async (
  application
) => {
  if (!application) {
    return;
  }

  const resumePublicId =
    application.resume?.public_id;

  const photoPublicId =
    application.currentPhoto?.public_id;

  await Promise.allSettled([
    deleteCloudinaryResume(
      resumePublicId
    ),

    deleteCloudinaryPhoto(
      photoPublicId
    ),
  ]);
};

// ============================================================
// APPLY FOR JOB
// ============================================================

const applyForJob = async ({
  applicantId,
  body,
  files,
  file,
}) => {
  // ==========================================================
  // VALIDATE APPLICANT
  // ==========================================================

  if (!applicantId) {
    throw createError(
      "Authenticated applicant ID is missing.",
      401
    );
  }

  validateObjectId(
    applicantId,
    "Applicant ID"
  );

  // ==========================================================
  // NORMALIZE BODY
  // ==========================================================

  const applicationData =
    body &&
    typeof body === "object"
      ? body
      : {};

  if (
    !Object.keys(
      applicationData
    ).length
  ) {
    throw createError(
      "Application data is required.",
      400
    );
  }

  // ==========================================================
  // EXTRACT DATA
  // ==========================================================

  const {
    jobId,
    fullName,
    email,
    phone,
    dateOfBirth,
    college,
    course,
    branch,
    graduationYear,
    cgpa,
    currentLocation,
    aadhaarNumber,
    isAppearingStudent,
    github,
    linkedin,
    portfolio,
    coverLetter,
    eligibilityCode,
    instagramUsername,
    socialLinkedin,
    joinedWhatsappChannel,
  } = applicationData;

  // ==========================================================
  // GET USER
  // ==========================================================

  const applicant =
    await User.findById(
      applicantId
    );

  if (!applicant) {
    throw createError(
      "Applicant account not found.",
      404
    );
  }

  // ==========================================================
  // VALIDATE JOB
  // ==========================================================

  const job =
    await validateJob(jobId);

  // ==========================================================
  // DUPLICATE APPLICATION
  // ==========================================================

  const existingApplication =
    await checkDuplicateApplication(
      applicantId,
      jobId
    );

  if (existingApplication) {
    throw createError(
      "You have already applied for this job.",
      409
    );
  }

  // ==========================================================
  // VALIDATE APPLICATION DATA
  // ==========================================================

  const validated =
    validateApplicationData(
      applicationData
    );

  // ==========================================================
  // GET FILES
  // ==========================================================

  const resumeFile =
    getUploadedFile(
      files,
      "resume",
      file
    );

  const currentPhotoFile =
    getUploadedFile(
      files,
      "currentPhoto"
    );

  // ==========================================================
  // VALIDATE FILES
  // ==========================================================

  validateResume(
    resumeFile
  );

  validateCurrentPhoto(
    currentPhotoFile
  );

  // ==========================================================
  // BATTLE ARENA LEVEL
  // ==========================================================

  const currentBattleArenaLevel =
    getBattleArenaLevel(
      applicant
    );

  const requiredBattleArenaLevel =
    Number(
      job.minimumBattleArenaLevel || 0
    );

  // ==========================================================
  // ELIGIBILITY CODE
  // ==========================================================

  let eligibilityBypassed =
    false;

  let eligibilityCodeUsed =
    false;

  let validatedEligibilityCode =
    "";

  let eligibilityCodeDocument =
    null;

  if (
    eligibilityCode &&
    String(
      eligibilityCode
    ).trim()
  ) {
    const result =
      await validateEligibilityCode({
        code:
          eligibilityCode,

        jobId,

        applicantId,
      });

    eligibilityBypassed =
      result.bypassed;

    eligibilityCodeUsed =
      result.valid;

    validatedEligibilityCode =
      result.eligibilityCode;

    eligibilityCodeDocument =
      result.eligibilityCodeDocument;
  }

  // ==========================================================
  // BATTLE ARENA ELIGIBILITY
  // ==========================================================

  if (
    requiredBattleArenaLevel > 0 &&
    currentBattleArenaLevel <
      requiredBattleArenaLevel &&
    !eligibilityBypassed
  ) {
    throw createError(
      `You need Battle Arena Level ${requiredBattleArenaLevel} to apply for this job. Your current level is ${currentBattleArenaLevel}.`,
      403
    );
  }

  // ==========================================================
  // CGPA ELIGIBILITY
  // ==========================================================

  const minimumCGPA =
    Number(
      job.minimumCGPA || 0
    );

  if (
    minimumCGPA > 0 &&
    validated.cgpa <
      minimumCGPA
  ) {
    throw createError(
      `Minimum required CGPA is ${minimumCGPA}. Your CGPA is ${validated.cgpa}.`,
      403
    );
  }

  // ==========================================================
  // CLOUDINARY UPLOADS
  // ==========================================================

  let uploadedResume = null;
  let uploadedPhoto = null;

  try {
    // --------------------------------------------------------
    // Upload Resume
    // --------------------------------------------------------

    uploadedResume =
      await uploadResumeToCloudinary(
        resumeFile
      );

    // --------------------------------------------------------
    // Upload Current Photo
    // --------------------------------------------------------

    uploadedPhoto =
      await uploadCurrentPhotoToCloudinary(
        currentPhotoFile
      );
  } catch (error) {
    // If resume uploaded but photo failed,
    // remove the resume from Cloudinary.

    if (
      uploadedResume?.public_id
    ) {
      await deleteCloudinaryResume(
        uploadedResume.public_id
      );
    }

    if (
      uploadedPhoto?.public_id
    ) {
      await deleteCloudinaryPhoto(
        uploadedPhoto.public_id
      );
    }

    throw error;
  }

  // ==========================================================
  // TRANSACTION
  // ==========================================================

  const session =
    await mongoose.startSession();

  try {
    session.startTransaction();

    // ========================================================
    // CREATE APPLICATION
    // ========================================================

    const application =
      new JobApplication({
        applicant:
          applicantId,

        job:
          jobId,

        fullName:
          String(
            fullName
          ).trim(),

        email:
          String(
            email
          )
            .trim()
            .toLowerCase(),

        phone:
          String(
            phone
          ).trim(),

        dateOfBirth:
          dateOfBirth
            ? new Date(
                dateOfBirth
              )
            : null,

        college:
          String(
            college
          ).trim(),

        course:
          String(
            course
          ).trim(),

        branch:
          String(
            branch
          ).trim(),

        graduationYear:
          validated.graduationYear,

        cgpa:
          validated.cgpa,

        currentLocation:
          currentLocation
            ? String(
                currentLocation
              ).trim()
            : "",

        aadhaarNumber:
          validated.aadhaarNumber,

        isAppearingStudent:
          validated.isAppearingStudent,

        // ====================================================
        // CLOUDINARY RESUME
        // ====================================================

        resume: {
          public_id:
            uploadedResume.public_id,

          url:
            uploadedResume.secure_url,
        },

        // ====================================================
        // CLOUDINARY CURRENT PHOTO
        // ====================================================

        currentPhoto: {
          public_id:
            uploadedPhoto.public_id,

          url:
            uploadedPhoto.secure_url,
        },

        github:
          github
            ? String(
                github
              ).trim()
            : "",

        linkedin:
          linkedin
            ? String(
                linkedin
              ).trim()
            : "",

        portfolio:
          portfolio
            ? String(
                portfolio
              ).trim()
            : "",

        coverLetter:
          coverLetter
            ? String(
                coverLetter
              ).trim()
            : "",

        eligibilityCode:
          validatedEligibilityCode,

        eligibilityCodeUsed,

        eligibilityBypassed,

        instagramUsername:
          String(
            instagramUsername
          ).trim(),

        socialLinkedin:
          String(
            socialLinkedin
          ).trim(),

        joinedWhatsappChannel:
          validated.joinedWhatsappChannel,

        status:
          "Applied",

        appliedAt:
          new Date(),
      });

    // ========================================================
    // SAVE APPLICATION
    // ========================================================

    await application.save({
      session,
    });

    // ========================================================
    // CONSUME ELIGIBILITY CODE
    // ========================================================

    if (
      eligibilityCodeDocument &&
      eligibilityCodeUsed
    ) {
      await consumeEligibilityCode({
        eligibilityCodeDocument,

        applicantId,

        session,
      });
    }

    // ========================================================
    // COMMIT TRANSACTION
    // ========================================================

    await session.commitTransaction();

    // ========================================================
    // RETURN APPLICATION
    // ========================================================

    return await JobApplication.findById(
      application._id
    )
      .populate(
        "job",
        "title company companyLogo location jobType workMode salary"
      )
      .populate(
        "applicant",
        "name email"
      );
  } catch (error) {
    // ========================================================
    // ABORT TRANSACTION
    // ========================================================

    await session.abortTransaction();

    // ========================================================
    // CLEAN CLOUDINARY FILES
    // ========================================================

    if (
      uploadedResume?.public_id
    ) {
      await deleteCloudinaryResume(
        uploadedResume.public_id
      );
    }

    if (
      uploadedPhoto?.public_id
    ) {
      await deleteCloudinaryPhoto(
        uploadedPhoto.public_id
      );
    }

    // ========================================================
    // DUPLICATE KEY ERROR
    // ========================================================

    if (
      error.code === 11000
    ) {
      throw createError(
        "You have already applied for this job.",
        409
      );
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

// ============================================================
// GET APPLIED JOBS
// ============================================================

const getAppliedJobs = async (
  applicantId,
  options = {}
) => {
  validateObjectId(
    applicantId,
    "Applicant ID"
  );

  const page =
    Math.max(
      Number(
        options.page
      ) || 1,
      1
    );

  const limit =
    Math.min(
      Math.max(
        Number(
          options.limit
        ) || 10,
        1
      ),
      100
    );

  const skip =
    (page - 1) * limit;

  const query = {
    applicant:
      applicantId,
  };

  // ==========================================================
  // STATUS FILTER
  // ==========================================================

  if (options.status) {
    if (
      !ALLOWED_STATUSES.includes(
        options.status
      )
    ) {
      throw createError(
        "Invalid application status."
      );
    }

    query.status =
      options.status;
  }

  const [
    applications,
    total,
  ] = await Promise.all([
    JobApplication.find(
      query
    )
      .populate(
        "job",
        "title company companyLogo location jobType workMode salary"
      )
      .sort({
        appliedAt: -1,
      })
      .skip(skip)
      .limit(limit),

    JobApplication.countDocuments(
      query
    ),
  ]);

  return {
    applications,

    pagination: {
      page,

      limit,

      total,

      totalPages:
        Math.ceil(
          total / limit
        ),

      hasNextPage:
        page * limit <
        total,

      hasPreviousPage:
        page > 1,
    },
  };
};

// ============================================================
// CHECK APPLICATION
// ============================================================

const checkApplication = async (
  applicantId,
  jobId
) => {
  validateObjectId(
    applicantId,
    "Applicant ID"
  );

  validateObjectId(
    jobId,
    "Job ID"
  );

  const application =
    await JobApplication.findOne({
      applicant:
        applicantId,

      job:
        jobId,
    }).populate(
      "job",
      "title company companyLogo location"
    );

  return {
    applied:
      Boolean(
        application
      ),

    application:
      application ||
      null,
  };
};

// ============================================================
// GET APPLICATION BY ID
// ============================================================

const getApplicationById = async (
  applicationId,
  applicantId
) => {
  validateObjectId(
    applicationId,
    "Application ID"
  );

  validateObjectId(
    applicantId,
    "Applicant ID"
  );

  const application =
    await JobApplication.findOne({
      _id:
        applicationId,

      applicant:
        applicantId,
    })
      .populate(
        "job",
        "title company companyLogo location jobType workMode salary description"
      )
      .populate(
        "applicant",
        "name email"
      );

  if (!application) {
    throw createError(
      "Application not found.",
      404
    );
  }

  return application;
};

// ============================================================
// DELETE APPLICATION
// ============================================================

const deleteApplication = async (
  applicationId,
  userId,
  isAdmin = false
) => {
  validateObjectId(
    applicationId,
    "Application ID"
  );

  validateObjectId(
    userId,
    "User ID"
  );

  const query = {
    _id:
      applicationId,
  };

  if (!isAdmin) {
    query.applicant =
      userId;
  }

  const application =
    await JobApplication.findOne(
      query
    );

  if (!application) {
    throw createError(
      "Application not found.",
      404
    );
  }

  // User cannot delete final applications
  if (
    !isAdmin &&
    [
      "Selected",
      "Rejected",
    ].includes(
      application.status
    )
  ) {
    throw createError(
      `You cannot delete an application with status "${application.status}".`,
      400
    );
  }

  // ==========================================================
  // DELETE DATABASE RECORD
  // ==========================================================

  await JobApplication.deleteOne({
    _id:
      applicationId,
  });

  // ==========================================================
  // DELETE CLOUDINARY FILES
  // ==========================================================

  await deleteApplicationFiles(
    application
  );

  return application;
};

// ============================================================
// GET ALL APPLICATIONS - ADMIN
// ============================================================

const getAllApplications = async (
  options = {}
) => {
  const page =
    Math.max(
      Number(
        options.page
      ) || 1,
      1
    );

  const limit =
    Math.min(
      Math.max(
        Number(
          options.limit
        ) || 20,
        1
      ),
      100
    );

  const skip =
    (page - 1) * limit;

  const query = {};

  // ==========================================================
  // STATUS
  // ==========================================================

  if (options.status) {
    if (
      !ALLOWED_STATUSES.includes(
        options.status
      )
    ) {
      throw createError(
        "Invalid application status."
      );
    }

    query.status =
      options.status;
  }

  // ==========================================================
  // JOB
  // ==========================================================

  if (options.jobId) {
    validateObjectId(
      options.jobId,
      "Job ID"
    );

    query.job =
      options.jobId;
  }

  // ==========================================================
  // SEARCH
  // ==========================================================

  if (
    options.search?.trim()
  ) {
    const search =
      options.search.trim();

    query.$or = [
      {
        fullName: {
          $regex:
            search,
          $options:
            "i",
        },
      },

      {
        email: {
          $regex:
            search,
          $options:
            "i",
        },
      },

      {
        phone: {
          $regex:
            search,
          $options:
            "i",
        },
      },

      {
        college: {
          $regex:
            search,
          $options:
            "i",
        },
      },

      {
        instagramUsername: {
          $regex:
            search,
          $options:
            "i",
        },
      },
    ];
  }

  const [
    applications,
    total,
  ] = await Promise.all([
    JobApplication.find(
      query
    )
      .populate(
        "applicant",
        "name email phone"
      )
      .populate(
        "job",
        "title company companyLogo location jobType workMode"
      )
      .sort({
        appliedAt: -1,
      })
      .skip(skip)
      .limit(limit),

    JobApplication.countDocuments(
      query
    ),
  ]);

  return {
    applications,

    pagination: {
      page,

      limit,

      total,

      totalPages:
        Math.ceil(
          total / limit
        ),

      hasNextPage:
        page * limit <
        total,

      hasPreviousPage:
        page > 1,
    },
  };
};

// ============================================================
// GET APPLICATIONS BY JOB - ADMIN
// ============================================================

const getApplicationsByJob = async (
  jobId,
  options = {}
) => {
  validateObjectId(
    jobId,
    "Job ID"
  );

  const job =
    await Job.findById(
      jobId
    ).select(
      "title company companyLogo location"
    );

  if (!job) {
    throw createError(
      "Job not found.",
      404
    );
  }

  const page =
    Math.max(
      Number(
        options.page
      ) || 1,
      1
    );

  const limit =
    Math.min(
      Math.max(
        Number(
          options.limit
        ) || 20,
        1
      ),
      100
    );

  const skip =
    (page - 1) * limit;

  const query = {
    job:
      jobId,
  };

  // ==========================================================
  // STATUS
  // ==========================================================

  if (options.status) {
    if (
      !ALLOWED_STATUSES.includes(
        options.status
      )
    ) {
      throw createError(
        "Invalid application status."
      );
    }

    query.status =
      options.status;
  }

  // ==========================================================
  // SEARCH
  // ==========================================================

  if (
    options.search?.trim()
  ) {
    const search =
      options.search.trim();

    query.$or = [
      {
        fullName: {
          $regex:
            search,
          $options:
            "i",
        },
      },

      {
        email: {
          $regex:
            search,
          $options:
            "i",
        },
      },

      {
        phone: {
          $regex:
            search,
          $options:
            "i",
        },
      },

      {
        college: {
          $regex:
            search,
          $options:
            "i",
        },
      },

      {
        branch: {
          $regex:
            search,
          $options:
            "i",
        },
      },
    ];
  }

  const [
    applications,
    total,
  ] = await Promise.all([
    JobApplication.find(
      query
    )
      .populate(
        "applicant",
        "name email phone"
      )
      .populate(
        "job",
        "title company companyLogo location jobType workMode"
      )
      .sort({
        appliedAt: -1,
      })
      .skip(skip)
      .limit(limit),

    JobApplication.countDocuments(
      query
    ),
  ]);

  return {
    job,

    applications,

    pagination: {
      page,

      limit,

      total,

      totalPages:
        Math.ceil(
          total / limit
        ),

      hasNextPage:
        page * limit <
        total,

      hasPreviousPage:
        page > 1,
    },
  };
};

// ============================================================
// UPDATE APPLICATION STATUS - ADMIN
// ============================================================

const updateApplicationStatus = async (
  applicationId,
  status,
  adminId
) => {
  validateObjectId(
    applicationId,
    "Application ID"
  );

  validateObjectId(
    adminId,
    "Admin ID"
  );

  if (
    !ALLOWED_STATUSES.includes(
      status
    )
  ) {
    throw createError(
      "Invalid application status."
    );
  }

  const application =
    await JobApplication.findById(
      applicationId
    );

  if (!application) {
    throw createError(
      "Application not found.",
      404
    );
  }

  application.status =
    status;

  await application.save();

  return await JobApplication.findById(
    application._id
  )
    .populate(
      "applicant",
      "name email phone"
    )
    .populate(
      "job",
      "title company companyLogo location"
    );
};

// ============================================================
// APPLICATION STATISTICS
// ============================================================

const getApplicationStats = async (
  jobId = null
) => {
  const match = {};

  if (jobId) {
    validateObjectId(
      jobId,
      "Job ID"
    );

    match.job =
      new mongoose.Types.ObjectId(
        jobId
      );
  }

  const [
    totalApplications,
    statusStats,
  ] = await Promise.all([
    JobApplication.countDocuments(
      match
    ),

    JobApplication.aggregate([
      {
        $match:
          match,
      },

      {
        $group: {
          _id:
            "$status",

          count: {
            $sum:
              1,
          },
        },
      },

      {
        $sort: {
          count:
            -1,
        },
      },
    ]),
  ]);

  const byStatus = {};

  for (
    const item of statusStats
  ) {
    byStatus[
      item._id
    ] =
      item.count;
  }

  return {
    totalApplications,

    byStatus,

    applied:
      byStatus.Applied ||
      0,

    underReview:
      byStatus[
        "Under Review"
      ] || 0,

    shortlisted:
      byStatus.Shortlisted ||
      0,

    interviewScheduled:
      byStatus[
        "Interview Scheduled"
      ] || 0,

    selected:
      byStatus.Selected ||
      0,

    rejected:
      byStatus.Rejected ||
      0,

    withdrawn:
      byStatus.Withdrawn ||
      0,
  };
};

// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  // ----------------------------------------------------------
  // USER
  // ----------------------------------------------------------

  applyForJob,

  getAppliedJobs,

  checkApplication,

  getApplicationById,

  deleteApplication,

  // ----------------------------------------------------------
  // ADMIN
  // ----------------------------------------------------------

  getAllApplications,

  getApplicationsByJob,

  updateApplicationStatus,

  getApplicationStats,

  // ----------------------------------------------------------
  // VALIDATION HELPERS
  // ----------------------------------------------------------

  validateJob,

  validateApplicationData,

  validateResume,

  validateCurrentPhoto,

  validateEligibilityCode,

  // ----------------------------------------------------------
  // CLOUDINARY
  // ----------------------------------------------------------

  uploadResumeToCloudinary,

  uploadCurrentPhotoToCloudinary,

  deleteCloudinaryResume,

  deleteCloudinaryPhoto,

  deleteApplicationFiles,
};