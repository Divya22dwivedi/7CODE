// ============================================================
// API CONFIG
// ============================================================

export const ROOM_API =
  "/rooms/getallroom?all=true&type=all";

// IMPORTANT:
// Agar tumhare MCQ route ka naam different hai,
// sirf is endpoint ko change karna hai.
export const MCQ_API =
  "/mcq/getAllMCQProblem?page=1&limit=50";

export const PROBLEM_API =
  "/problem/getAllProblem?page=1&limit=50";

// ============================================================
// DEFAULT FORM
// ============================================================

export const DEFAULT_FORM = {
  room: "",
  name: "",
  bundleNumber: 1,
  stage: 1,
  unlockLevel: 1,
  isActive: true,
  isLocked: false,
  questions: [],
};