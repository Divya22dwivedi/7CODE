// ============================================================
// FILE HELPERS
// ============================================================

export const formatFileSize = (bytes) => {
  if (!bytes) return "0 KB";

  const mb = bytes / (1024 * 1024);

  if (mb >= 1) {
    return `${mb.toFixed(2)} MB`;
  }

  return `${Math.ceil(bytes / 1024)} KB`;
};

// ============================================================
// FILE VALIDATION
// ============================================================

export const MAX_RESUME_SIZE = 5 * 1024 * 1024;
export const MAX_PHOTO_SIZE = 2 * 1024 * 1024;

export const ALLOWED_RESUME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export const ALLOWED_PHOTO_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];