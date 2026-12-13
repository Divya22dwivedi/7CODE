import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router";

import axiosClient from "../../utils/axiosClient";

import Header from "./Header";
import Footer from "./Footer";

import {
  SectionCard,
  Input,
  ArrayTextarea,
} from "./job/update/FormComponents";

import JobBasicInfo from "./job/update/JobBasicInfo";
import JobResponsibilities from "./job/update/JobResponsibilities";
import JobRequirements from "./job/update/JobRequirements";
import JobCompensation from "./job/update/JobCompensation";
import JobSkills from "./job/update/JobSkills";
import JobEligibility from "./job/update/JobEligibility";
import JobApplication from "./job/update/JobApplication";
import JobVisibility from "./job/update/JobVisibility";

import { jobSchema } from "./job/update/jobSchema";
import { emptyJobValues } from "./job/update/jobDefaults";

import {
  formatDateTimeLocal,
  formatJobData,
} from "./job/update/jobHelpers";

// =====================================================
// COMPONENT
// =====================================================

function AdminUpdateJob() {
  const { jobId } = useParams();

  const navigate = useNavigate();

  const [loading, setLoading] =
    useState(true);

  const [loadError, setLoadError] =
    useState("");

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm({
    resolver: zodResolver(jobSchema),

    defaultValues:
      emptyJobValues,
  });

  // ===================================================
  // FETCH JOB
  // ===================================================

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const response =
          await axiosClient.get(
            `/job/${jobId}`
          );

        const job =
          response.data?.job ||
          response.data?.data ||
          response.data;

        if (!job) {
          throw new Error(
            "Job data not found"
          );
        }

        reset({
          title:
            job.title || "",

          company:
            job.company || "",

          companyLogo:
            job.companyLogo || "",

          companyWebsite:
            job.companyWebsite || "",

          companyDescription:
            job.companyDescription || "",

          description:
            job.description || "",

          responsibilities:
            Array.isArray(
              job.responsibilities
            ) &&
            job.responsibilities.length
              ? job.responsibilities
              : [""],

          requirements:
            Array.isArray(
              job.requirements
            ) &&
            job.requirements.length
              ? job.requirements
              : [""],

          skills:
            Array.isArray(job.skills)
              ? job.skills
              : [],

          perks:
            Array.isArray(job.perks) &&
            job.perks.length
              ? job.perks
              : [""],

          location:
            job.location ||
            "Remote",

          employmentType:
            job.employmentType ||
            "Full-Time",

          workMode:
            job.workMode ||
            "Remote",

          internshipDuration:
            Number(
              job.internshipDuration ?? 0
            ),

          internshipDurationUnit:
            job.internshipDurationUnit ||
            "Months",

          workingHoursPerDay:
            Number(
              job.workingHoursPerDay ?? 8
            ),

          workingDaysPerWeek:
            Number(
              job.workingDaysPerWeek ?? 5
            ),

          experienceLevel:
            job.experienceLevel ||
            "Fresher",

          category:
            job.category ||
            "Software Development",

          tags:
            Array.isArray(job.tags)
              ? job.tags
              : [],

          openings:
            Number(
              job.openings ?? 1
            ),

          salaryMin:
            Number(
              job.salaryMin ?? 0
            ),

          salaryMax:
            Number(
              job.salaryMax ?? 0
            ),

          salaryCurrency:
            job.salaryCurrency ||
            "INR",

          minimumCGPA:
            Number(
              job.minimumCGPA ?? 0
            ),

          eligibleCourses:
            Array.isArray(
              job.eligibleCourses
            )
              ? job.eligibleCourses
              : [],

          eligibleBranches:
            Array.isArray(
              job.eligibleBranches
            )
              ? job.eligibleBranches
              : [],

          eligibleBatches:
            Array.isArray(
              job.eligibleBatches
            )
              ? job.eligibleBatches.map(
                  Number
                )
              : [],

          minimumAge:
            Number(
              job.minimumAge ?? 18
            ),

          maximumAge:
            Number(
              job.maximumAge ?? 100
            ),

          minimumBattleArenaLevel:
            Number(
              job.minimumBattleArenaLevel ??
                0
            ),

          applicationDeadline:
            formatDateTimeLocal(
              job.applicationDeadline
            ),

          applyLink:
            job.applyLink || "",

          externalApplication:
            Boolean(
              job.externalApplication
            ),

          featured:
            Boolean(job.featured),

          verified:
            Boolean(job.verified),

          isActive:
            job.isActive !== false,
        });
      } catch (error) {
        console.error(
          "Fetch Job Error:",
          error
        );

        setLoadError(
          error.response?.data
            ?.error ||
            error.response?.data
              ?.message ||
            error.message ||
            "Failed to load job"
        );
      } finally {
        setLoading(false);
      }
    };

    if (jobId) {
      fetchJob();
    }
  }, [jobId, reset]);

  // ===================================================
  // SUBMIT UPDATE
  // ===================================================

  const onSubmit = async (data) => {
    try {
      const formattedData =
        formatJobData(data);

      await axiosClient.put(
        `/job/update/${jobId}`,
        formattedData
      );

      alert(
        "Job updated successfully!"
      );

      navigate(-1);
    } catch (error) {
      console.error(
        "Update Job Error:",
        error
      );

      alert(
        `Error: ${
          error.response?.data
            ?.message ||
          error.response?.data
            ?.error ||
          error.message
        }`
      );
    }
  };

  // ===================================================
  // LOADING
  // ===================================================

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-950">
        <Header />

        <main
          className="
            flex-1
            flex
            items-center
            justify-center
            bg-gradient-to-br
            from-slate-950
            via-purple-950/80
            to-slate-950
            text-white
          "
        >
          <div className="text-center">
            <span className="loading loading-spinner loading-lg" />

            <p className="mt-4 text-gray-300">
              Loading job...
            </p>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  // ===================================================
  // LOAD ERROR
  // ===================================================

  if (loadError) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-950">
        <Header />

        <main
          className="
            flex-1
            flex
            items-center
            justify-center
            bg-gradient-to-br
            from-slate-950
            via-purple-950/80
            to-slate-950
            text-white
            px-6
          "
        >
          <div className="text-center">
            <div
              className="
                w-16
                h-16
                mx-auto
                rounded-2xl
                bg-red-500/10
                border
                border-red-400/20
                flex
                items-center
                justify-center
                text-red-400
                text-2xl
                mb-5
              "
            >
              !
            </div>

            <h2 className="text-2xl font-bold text-red-400">
              Failed to Load Job
            </h2>

            <p className="text-gray-300 mt-3 max-w-lg">
              {loadError}
            </p>

            <button
              type="button"
              onClick={() =>
                navigate(-1)
              }
              className="
                mt-6
                px-5
                py-2.5
                rounded-xl
                bg-white/5
                border
                border-white/10
                text-gray-200
                hover:bg-white/10
                transition
              "
            >
              ← Go Back
            </button>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  // ===================================================
  // UI
  // ===================================================

  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <Header />

      <main
        className="
          flex-1
          bg-gradient-to-br
          from-slate-950
          via-purple-950/80
          to-slate-950
          text-white
        "
      >
        <div
          className="
            max-w-7xl
            mx-auto
            px-4
            sm:px-6
            lg:px-8
            py-8
            md:py-12
          "
        >
          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <div
            className="
              flex
              flex-col
              md:flex-row
              md:items-center
              md:justify-between
              gap-5
              mb-8
            "
          >
            <div>
              <div
                className="
                  inline-flex
                  items-center
                  gap-2
                  px-3
                  py-1.5
                  rounded-full
                  bg-purple-500/10
                  border
                  border-purple-400/20
                  text-purple-300
                  text-xs
                  font-medium
                  mb-3
                "
              >
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />

                Admin Job Management
              </div>

              <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                Update Job
              </h1>

              <p className="text-gray-400 mt-2 max-w-2xl">
                Update the complete job opportunity,
                eligibility criteria and application
                settings.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate(-1)
              }
              className="
                self-start
                px-5
                py-2.5
                rounded-xl
                bg-white/5
                border
                border-white/10
                text-gray-200
                hover:bg-white/10
                transition
              "
            >
              ← Back
            </button>
          </div>

          <form
            onSubmit={handleSubmit(
              onSubmit
            )}
            className="space-y-7"
          >
            {/* =================================================
                BASIC INFORMATION
            ================================================= */}

            <JobBasicInfo
              register={register}
              errors={errors}
            />

            {/* =================================================
                RESPONSIBILITIES
            ================================================= */}

            <JobResponsibilities
              control={control}
            />

            {/* =================================================
                REQUIREMENTS
            ================================================= */}

            <JobRequirements
              control={control}
            />

            {/* =================================================
                SALARY
            ================================================= */}

            <JobCompensation
              register={register}
            />

            {/* =================================================
                SKILLS
            ================================================= */}

            <JobSkills
              control={control}
            />

            {/* =================================================
                ELIGIBILITY
            ================================================= */}

            <JobEligibility
              register={register}
              control={control}
            />

            {/* =================================================
                BATTLE ARENA
            ================================================= */}

            <SectionCard
              title="⚔️ Battle Arena Eligibility"
              description="Control eligibility based on the candidate's Battle Arena level."
              accent="orange"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <Input
                  label="Minimum Battle Arena Level"
                  type="number"
                  min="0"
                  placeholder="20"
                  hint="Set 0 if there is no Battle Arena level requirement."
                  {...register(
                    "minimumBattleArenaLevel",
                    {
                      valueAsNumber: true,
                    }
                  )}
                />

                <div className="rounded-xl bg-orange-500/5 border border-orange-400/10 p-5">
                  <h3 className="font-semibold text-orange-300 mb-2">
                    Eligibility Code
                  </h3>

                  <p className="text-sm leading-6 text-gray-400">
                    Users below this Battle
                    Arena level can later
                    bypass the requirement
                    using a valid unique
                    eligibility code generated
                    for this job.
                  </p>
                </div>
              </div>
            </SectionCard>

            {/* =================================================
                PERKS
            ================================================= */}

            <SectionCard
              title="Perks & Benefits"
              description="Highlight everything valuable candidates receive with the role."
              accent="green"
            >
              <ArrayTextarea
                control={control}
                name="perks"
                label="Perks & Benefits"
                hint="One perk or benefit per line."
                placeholder={`Competitive salary package
Health insurance
Flexible working hours
Remote work option
Learning and development budget
Paid certifications
Performance bonuses`}
              />

              <div
                className="
                  mt-4
                  flex
                  items-start
                  gap-3
                  rounded-xl
                  bg-emerald-500/5
                  border
                  border-emerald-400/10
                  p-4
                "
              >
                <span className="text-emerald-300 text-lg">
                  ✓
                </span>

                <p className="text-sm text-gray-400">
                  Use short, meaningful lines so
                  benefits are easy to scan on the
                  job details page.
                </p>
              </div>
            </SectionCard>

            {/* =================================================
                APPLICATION
            ================================================= */}

            <JobApplication
              register={register}
            />

            {/* =================================================
                VISIBILITY
            ================================================= */}

            <JobVisibility
              register={register}
            />

            {/* =================================================
                SUBMIT
            ================================================= */}

            <div
              className="
                sticky
                bottom-4
                z-20
                p-3
                rounded-2xl
                bg-slate-950/90
                backdrop-blur-xl
                border
                border-white/10
                shadow-2xl
              "
            >
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() =>
                    navigate(-1)
                  }
                  className="
                    sm:w-40
                    h-12
                    rounded-xl
                    border
                    border-white/10
                    bg-white/5
                    text-gray-300
                    hover:bg-white/10
                    transition
                  "
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="
                    flex-1
                    h-12
                    rounded-xl
                    bg-gradient-to-r
                    from-purple-500
                    via-fuchsia-500
                    to-pink-500
                    text-white
                    font-semibold
                    shadow-lg
                    shadow-purple-900/30
                    hover:shadow-purple-900/50
                    hover:scale-[1.005]
                    transition
                    disabled:opacity-50
                    disabled:cursor-not-allowed
                  "
                >
                  {isSubmitting
                    ? "Updating Job..."
                    : "Update Job"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default AdminUpdateJob;