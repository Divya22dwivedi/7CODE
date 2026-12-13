// =====================================================
// ARRAY CLEANER
// =====================================================

export const cleanArray = (items) =>
  (Array.isArray(items) ? items : [])
    .map((item) => String(item).trim())
    .filter(Boolean);

// =====================================================
// FORMAT JOB DATA
// =====================================================

export const formatJobData = (data) => {
  return {
    ...data,

    companyLogo:
      data.companyLogo?.trim() || "",

    companyWebsite:
      data.companyWebsite?.trim() || "",

    companyDescription:
      data.companyDescription?.trim() || "",

    description:
      data.description?.trim() || "",

    responsibilities: cleanArray(
      data.responsibilities
    ),

    requirements: cleanArray(
      data.requirements
    ),

    perks: cleanArray(data.perks),

    skills: cleanArray(data.skills),

    tags: cleanArray(data.tags),

    eligibleCourses: cleanArray(
      data.eligibleCourses
    ),

    eligibleBranches: cleanArray(
      data.eligibleBranches
    ),

    eligibleBatches: Array.isArray(
      data.eligibleBatches
    )
      ? data.eligibleBatches.map(Number)
      : [],

    salaryMin:
      Number(data.salaryMin) || 0,

    salaryMax:
      Number(data.salaryMax) || 0,

    internshipDuration:
      Number(data.internshipDuration) || 0,

    internshipDurationUnit:
      data.internshipDurationUnit || "Months",

    workingHoursPerDay:
      Number(data.workingHoursPerDay) || 8,

    workingDaysPerWeek:
      Number(data.workingDaysPerWeek) || 5,

    minimumCGPA:
      data.minimumCGPA ?? 0,

    minimumAge:
      data.minimumAge ?? 18,

    maximumAge:
      data.maximumAge ?? 100,

    minimumBattleArenaLevel:
      data.minimumBattleArenaLevel ?? 0,

    applicationDeadline:
      new Date(data.applicationDeadline),
  };
};