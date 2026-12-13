// =====================================================
// DATE FORMATTER
// =====================================================

export const formatDateTimeLocal = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  const offset =
    parsedDate.getTimezoneOffset();

  const localDate = new Date(
    parsedDate.getTime() -
      offset * 60000
  );

  return localDate
    .toISOString()
    .slice(0, 16);
};

// =====================================================
// ARRAY CLEANER
// =====================================================

export const cleanArray = (items) =>
  (
    Array.isArray(items)
      ? items
      : []
  )
    .map((item) =>
      String(item).trim()
    )
    .filter(Boolean);

// =====================================================
// FORMAT UPDATE DATA
// =====================================================

export const formatJobData = (data) => {
  return {
    ...data,

    companyLogo:
      data.companyLogo?.trim() || "",

    companyWebsite:
      data.companyWebsite?.trim() || "",

    internshipDuration:
      Number(data.internshipDuration) || 0,

    internshipDurationUnit:
      data.internshipDurationUnit ||
      "Months",

    workingHoursPerDay:
      Number(data.workingHoursPerDay) || 8,

    workingDaysPerWeek:
      Number(data.workingDaysPerWeek) || 5,

    companyDescription:
      data.companyDescription?.trim() ||
      "",

    description:
      data.description?.trim() || "",

    responsibilities:
      cleanArray(
        data.responsibilities
      ),

    requirements:
      cleanArray(
        data.requirements
      ),

    perks:
      cleanArray(data.perks),

    skills:
      cleanArray(data.skills),

    tags:
      cleanArray(data.tags),

    eligibleCourses:
      cleanArray(
        data.eligibleCourses
      ),

    eligibleBranches:
      cleanArray(
        data.eligibleBranches
      ),

    eligibleBatches:
      Array.isArray(
        data.eligibleBatches
      )
        ? data.eligibleBatches.map(
            Number
          )
        : [],

    salaryMin:
      Number(data.salaryMin) || 0,

    salaryMax:
      Number(data.salaryMax) || 0,

    minimumCGPA:
      data.minimumCGPA ?? 0,

    minimumAge:
      data.minimumAge ?? 18,

    maximumAge:
      data.maximumAge ?? 100,

    minimumBattleArenaLevel:
      data.minimumBattleArenaLevel ??
      0,

    applicationDeadline:
      new Date(
        data.applicationDeadline
      ),
  };
};