import { z } from "zod";

import {
  isDisposableEmail,
  emailRegex,
  passwordRegex,
  usernameRegex,
} from "./signupHelpers";

export const baseSignupSchema = z.object({
  username: z
    .string()
    .min(1, "Username is required")
    .min(6, "Username must be at least 6 characters")
    .max(35, "Username must be less than 35 characters")
    .regex(
      usernameRegex,
      "Username must contain only letters, numbers, hyphens and underscores, and may not start and ends with a hyphen and underscore"
    ),

  password: z
    .string()
    .min(1, "Please enter your password")
    .min(8, "Password must be at least 8 characters")
    .max(25, "Password must be less than 25 characters")
    .regex(
      passwordRegex,
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&*)"
    ),

  confirmPassword: z
    .string()
    .min(1, "Please enter your password again")
    .min(
      8,
      "Confirm Password must be at least 8 characters"
    )
    .max(
      25,
      "Confirm Password must be less than 25 characters"
    ),

  emailId: z
    .string()
    .min(1, "E-mail address is required")
    .min(
      6,
      "E-mail address must be at least 6 characters"
    )
    .max(
      35,
      "E-mail address must be less than 35 characters"
    )
    .regex(emailRegex, "Invalid E-mail address")
    .refine(
      (email) => !isDisposableEmail(email),
      "Disposable email addresses are not allowed"
    ),

  state: z
    .string()
    .min(1, "Please select your state"),

  avatar: z
    .string()
    .min(1, "Please select an avatar"),

  turnstileToken: z
    .string()
    .min(
      1,
      "Please verify that you are not a robot"
    ),
});

export const signupSchema =
  baseSignupSchema.refine(
    (data) =>
      data.password === data.confirmPassword,
    {
      message:
        "The passwords you entered do not match",
      path: ["confirmPassword"],
    }
  );