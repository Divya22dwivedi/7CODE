// src/pages/learningGround/login/loginSchema.js

import { z } from "zod";

export const EMAIL_REGEX =
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const USERNAME_REGEX =
  /^(?![-_])[A-Za-z0-9_-]+(?<![-_])$/;

export const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,25}$/;

export const loginSchema = z.object({
  userNameOrEmail: z
    .string()
    .min(
      1,
      "Username or Email address is required"
    )
    .min(
      6,
      "Username or Email address must be at least 6 characters"
    )
    .max(
      35,
      "Username or E-mail address must be less than 35 characters"
    )
    .refine(
      (value) => {
        const isEmail =
          EMAIL_REGEX.test(value);

        const isUsername =
          USERNAME_REGEX.test(value);

        return isEmail || isUsername;
      },
      {
        message:
          "Must be a valid email address or a username",
      }
    ),

  password: z
    .string()
    .min(
      1,
      "Please enter your password"
    )
    .min(
      8,
      "Password must be at least 8 characters"
    )
    .max(
      25,
      "Password must be less than 25 characters"
    )
    .regex(
      PASSWORD_REGEX,
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&*)"
    ),

  rememberMe: z
    .boolean()
    .optional(),

  turnstileToken: z
    .string()
    .min(
      1,
      "Please verify that you are not a robot"
    ),
});