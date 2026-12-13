// ============================================================
// RESPONSE NORMALIZER
// ============================================================

export const normalizeArrayResponse = (
  response,
  type = "default"
) => {
  const data = response?.data;

  if (Array.isArray(data)) {
    return data;
  }

  // Problem controller response
  if (
    type === "problem" &&
    Array.isArray(data?.problems)
  ) {
    return data.problems;
  }

  // MCQ controller response
  if (
    type === "mcq" &&
    Array.isArray(data?.questions)
  ) {
    return data.questions;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  if (Array.isArray(data?.questions)) {
    return data.questions;
  }

  if (Array.isArray(data?.problems)) {
    return data.problems;
  }

  return [];
};

// ============================================================
// QUESTION ID
// ============================================================

export const getQuestionId = (question) => {
  return question?._id || question?.id;
};