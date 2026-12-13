import { z } from "zod";

// =====================================================
// JOB VALIDATION SCHEMA
// =====================================================

export const jobSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Job title is required"),

  company: z
    .string()
    .trim()
    .min(1, "Company is required"),

  companyLogo: z
    .string()
    .optional(),

  companyWebsite: z
    .string()
    .optional(),

  companyDescription: z
    .string()
    .optional(),

  description: z
    .string()
    .trim()
    .min(1, "Job description is required"),

  responsibilities: z
    .array(z.string())
    .optional(),

  requirements: z
    .array(z.string())
    .optional(),

  skills: z
    .array(z.string())
    .optional(),

  perks: z
    .array(z.string())
    .optional(),

  location: z
    .string()
    .trim()
    .min(1, "Location is required"),

  employmentType: z.enum([
    "Full-Time",
    "Part-Time",
    "Internship",
    "Contract",
    "Freelance",
  ]),

  internshipDuration: z
    .number()
    .min(0, "Duration cannot be negative"),

  internshipDurationUnit: z.enum([
    "Weeks",
    "Months",
  ]),

  // ===================================================
  // WORKING SCHEDULE
  // ===================================================

  workingHoursPerDay: z
    .number()
    .min(
      1,
      "Working hours must be at least 1"
    )
    .max(
      24,
      "Working hours cannot exceed 24"
    ),

  workingDaysPerWeek: z
    .number()
    .min(
      1,
      "Working days must be at least 1"
    )
    .max(
      7,
      "Working days cannot exceed 7"
    ),

  workMode: z.enum([
    "Remote",
    "Hybrid",
    "Onsite",
  ]),

  experienceLevel: z.enum([
    "Fresher",
    "0-1 Years",
    "1-3 Years",
    "3-5 Years",
    "5+ Years",
  ]),

  category: z
    .string()
    .min(
      1,
      "Job category is required"
    ),

  tags: z
    .array(z.string())
    .optional(),

  openings: z
    .number()
    .min(
      1,
      "At least one opening is required"
    ),

  salaryMin: z
    .number()
    .min(0)
    .optional(),

  salaryMax: z
    .number()
    .min(0)
    .optional(),

  salaryCurrency: z
    .string()
    .default("INR"),

  minimumCGPA: z
    .number()
    .min(0)
    .max(10)
    .optional(),

  eligibleCourses: z
    .array(z.string())
    .optional(),

  eligibleBranches: z
    .array(z.string())
    .optional(),

  eligibleBatches: z
    .array(z.number())
    .optional(),

  minimumAge: z
    .number()
    .min(0)
    .optional(),

  maximumAge: z
    .number()
    .min(0)
    .optional(),

  minimumBattleArenaLevel: z
    .number()
    .min(0)
    .optional(),

  applicationDeadline: z
    .string()
    .min(
      1,
      "Application deadline is required"
    ),

  applyLink: z
    .string()
    .optional(),

  externalApplication: z.boolean(),

  featured: z.boolean(),

  verified: z.boolean(),

  isActive: z.boolean(),
});