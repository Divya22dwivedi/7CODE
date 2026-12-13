const multer = require("multer");

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = {
    resume: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],

    currentPhoto: [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ],
  };

  const allowedForField = allowedTypes[file.fieldname];

  if (!allowedForField) {
    return cb(
      new Error(`Unexpected file field: ${file.fieldname}`)
    );
  }

  if (!allowedForField.includes(file.mimetype)) {
    return cb(
      new Error(
        `Invalid file type for ${file.fieldname}.`
      )
    );
  }

  cb(null, true);
};

const upload = multer({
  storage,

  limits: {
    // Maximum individual file size.
    // Resume: 5 MB
    // Photo is additionally checked in service at 2 MB.
    fileSize: 5 * 1024 * 1024,

    // Only these two uploaded files are allowed.
    files: 2,
  },

  fileFilter,
});

module.exports = upload;