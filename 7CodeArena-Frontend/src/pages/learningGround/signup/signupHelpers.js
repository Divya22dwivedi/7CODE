import { blockedDomains } from "./signupConstants";

export const isDisposableEmail = (email = "") => {
  const domain = email.split("@")[1]?.toLowerCase();

  return blockedDomains.includes(domain);
};

export const usernameRegex =
  /^(?![-_])[A-Za-z0-9_-]{6,35}(?<![-_])$/;

export const emailRegex =
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,25}$/;

export const getPasswordStrength = (password = "") => {
  let score = 0;

  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[!@#$%^&*]/.test(password)) score++;

  return score;
};