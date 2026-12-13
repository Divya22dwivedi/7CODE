import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import axiosClient from "../../utils/axiosClient";
import { useNavigate } from "react-router";

import Header from "./Header";
import Footer from "./Footer";

import {
  SectionCard,
  ArrayTextarea,
  MultiSelectGrid
} from "./job/create/FormComponents";

import JobBasicInfo from "./job/create/JobBasicInfo";
import JobResponsibilities from "./job/create/JobResponsibilities";
import JobRequirements from "./job/create/JobRequirements";
import JobCompensation from "./job/create/JobCompensation";
import JobEligibility from "./job/create/JobEligibility";
import JobApplication from "./job/create/JobApplication";
import JobVisibility from "./job/create/JobVisibility";

import { SKILLS, TAGS } from "./job/create/jobConstants";

import { jobSchema } from "./job/create/jobSchema";

import { formatJobData } from "./job/create/jobHelpers";

import { Controller } from "react-hook-form";

// =====================================================
// COMPONENT
// =====================================================

function AdminCreateJob() {
  const navigate = useNavigate();

  const {
    register,
    control,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm({
    resolver: zodResolver(jobSchema),

    defaultValues: {
      title: "",
      company: "",
      companyLogo: "",
      companyWebsite: "",
      companyDescription: "",

      description: "",

      responsibilities: [""],
      requirements: [""],
      skills: [],
      perks: [],

      location: "Patna, Bihar",

      employmentType: "Full-Time",

      internshipDuration: 0,

      internshipDurationUnit: "Months",

      // Working Schedule
      workingHoursPerDay: 8,
      workingDaysPerWeek: 5,

      workMode: "Remote",

      experienceLevel: "Fresher",

      category: "Software Development",

      tags: [],

      openings: 1,

      salaryMin: 0,
      salaryMax: 0,
      salaryCurrency: "INR",

      minimumCGPA: 6,

      eligibleCourses: [],
      eligibleBranches: [],
      eligibleBatches: [],

      minimumAge: 18,
      maximumAge: 30,

      minimumBattleArenaLevel: 0,

      applicationDeadline: "",

      applyLink: "",
      externalApplication: false,

      featured: false,
      verified: false,
      isActive: true,
    },
  });

  // ===================================================
  // SUBMIT
  // ===================================================

  const onSubmit = async (data) => {
    try {
      const formattedData =
        formatJobData(data);

      await axiosClient.post(
        "/job/create",
        formattedData
      );

      alert(
        "Job created successfully!"
      );

      navigate(-1);
    } catch (error) {
      console.error(
        "Create Job Error:",
        error
      );

      alert(
        `Error: ${
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message
        }`
      );
    }
  };

  // ===================================================
  // RENDER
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8">
            <div>
              <div
                className="
                  inline-flex items-center gap-2
                  px-3 py-1.5
                  rounded-full
                  bg-purple-500/10
                  border border-purple-400/20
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
                Create New Job
              </h1>

              <p className="text-gray-400 mt-2 max-w-2xl">
                Create a complete and
                professional job opportunity
                for candidates.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate(-1)
              }
              className="
                self-start
                px-5 py-2.5
                rounded-xl
                bg-white/5
                border border-white/10
                text-gray-200
                hover:bg-white/10
                transition
              "
            >
              ← Back
            </button>
          </div>

          {/* =================================================
              FORM
          ================================================= */}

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

            <SectionCard
              title="Skills & Job Tags"
              description="Select all technologies and tags relevant to this job."
              accent="blue"
            >
              <div className="space-y-8">
                {/* SKILLS */}

                <Controller
                  name="skills"
                  control={control}
                  render={({ field }) => (
                    <MultiSelectGrid
                      label="Required Skills"
                      options={SKILLS}
                      value={field.value}
                      onChange={
                        field.onChange
                      }
                      hint="Click on skills to select or deselect them."
                      columns={3}
                    />
                  )}
                />

                {/* TAGS */}

                <div className="border-t border-white/10 pt-7">
                  <Controller
                    name="tags"
                    control={control}
                    render={({ field }) => (
                      <MultiSelectGrid
                        label="Job Tags"
                        options={TAGS}
                        value={field.value}
                        onChange={
                          field.onChange
                        }
                        hint="Add tags that help candidates discover this job."
                        columns={3}
                      />
                    )}
                  />
                </div>
              </div>
            </SectionCard>

            {/* =================================================
                ELIGIBILITY
            ================================================= */}

            <JobEligibility
              control={control}
              register={register}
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
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Minimum Battle Arena Level
                  </label>

                  <input
                    type="number"
                    min="0"
                    placeholder="20"
                    {...register(
                      "minimumBattleArenaLevel",
                      {
                        valueAsNumber: true,
                      }
                    )}
                    className="
                      w-full h-12 px-4 rounded-xl
                      bg-white/[0.07]
                      border border-white/10
                      text-white
                      placeholder:text-gray-500
                      outline-none
                      transition
                      focus:border-purple-400/70
                      focus:ring-2
                      focus:ring-purple-500/10
                    "
                  />

                  <p className="text-xs text-gray-500 mt-1">
                    Set 0 if there is no Battle
                    Arena level requirement.
                  </p>
                </div>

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

              <div className="mt-4 flex items-start gap-3 rounded-xl bg-emerald-500/5 border border-emerald-400/10 p-4">
                <span className="text-emerald-300 text-lg">
                  ✓
                </span>

                <p className="text-sm text-gray-400">
                  Use short, meaningful lines
                  so benefits are easy to scan
                  on the job details page.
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
                sticky bottom-4
                z-20
                p-3
                rounded-2xl
                bg-slate-950/90
                backdrop-blur-xl
                border border-white/10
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
                    border border-white/10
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
                    ? "Creating Job..."
                    : "Create Job"}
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

export default AdminCreateJob;