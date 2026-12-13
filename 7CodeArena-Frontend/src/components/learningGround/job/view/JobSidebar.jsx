import {
  Briefcase,
  Globe,
  Clock,
  Calendar,
  MapPin,
  Award,
  Users,
  GraduationCap,
  UserRound,
  Wallet,
  Trophy,
} from "lucide-react";

import {
  InfoItem,
  TagPill,
} from "./ViewJobPrimitives";

const JobSidebar = ({
  job,
  eligibleCourses,
  eligibleBranches,
  eligibleBatches,
  formatDate,
  formatDateTime,
  getSalary,
}) => {
  return (
    <aside className="space-y-6">
      {/* JOB OVERVIEW */}
      <section
        className="
          bg-white
          border
          border-gray-100
          rounded-2xl
          p-6
          shadow-sm
        "
      >
        <h3 className="font-bold text-gray-800 mb-5">
          Job Overview
        </h3>

        <div className="space-y-5">
          <InfoItem
            icon={Briefcase}
            label="Employment Type"
            value={job.employmentType}
          />

          <InfoItem
            icon={Globe}
            label="Work Mode"
            value={job.workMode}
          />

          {/* INTERNSHIP DURATION */}
          {job.internshipDuration > 0 && (
            <InfoItem
              icon={Clock}
              label="Internship Duration"
              value={`${job.internshipDuration} ${
                job.internshipDurationUnit ||
                "Months"
              }`}
            />
          )}

          {/* WORKING HOURS */}
          {job.workingHoursPerDay > 0 && (
            <InfoItem
              icon={Clock}
              label="Working Hours / Day"
              value={`${job.workingHoursPerDay} hours`}
            />
          )}

          {/* WORKING DAYS */}
          {job.workingDaysPerWeek > 0 && (
            <InfoItem
              icon={Calendar}
              label="Working Days / Week"
              value={`${job.workingDaysPerWeek} days`}
            />
          )}

          <InfoItem
            icon={MapPin}
            label="Location"
            value={job.location}
          />

          <InfoItem
            icon={Award}
            label="Experience Level"
            value={job.experienceLevel}
          />

          <InfoItem
            icon={Users}
            label="Openings"
            value={job.openings}
          />

          <InfoItem
            icon={Calendar}
            label="Application Deadline"
            value={formatDate(
              job.applicationDeadline
            )}
          />

          <InfoItem
            icon={Clock}
            label="Deadline Time"
            value={formatDateTime(
              job.applicationDeadline
            )}
          />

          <InfoItem
            icon={Wallet}
            label="Salary"
            value={getSalary()}
          />
        </div>
      </section>

      {/* ELIGIBILITY */}
      <section
        className="
          bg-white
          border
          border-gray-100
          rounded-2xl
          p-6
          shadow-sm
        "
      >
        <h3 className="font-bold text-gray-800 mb-5">
          Eligibility
        </h3>

        <div className="space-y-6">
          {/* CGPA */}
          <InfoItem
            icon={GraduationCap}
            label="Minimum CGPA"
            value={job.minimumCGPA || 0}
          />

          {/* AGE */}
          <InfoItem
            icon={UserRound}
            label="Age Requirement"
            value={`${job.minimumAge ?? 18} - ${
              job.maximumAge ?? 100
            } years`}
          />

          {/* COURSES */}
          <div>
            <p className="text-xs text-gray-400 mb-2">
              Eligible Courses
            </p>

            {eligibleCourses.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {eligibleCourses.map(
                  (course, index) => (
                    <TagPill
                      key={`${course}-${index}`}
                      variant="indigo"
                    >
                      {course}
                    </TagPill>
                  )
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                All courses
              </p>
            )}
          </div>

          {/* BRANCHES */}
          <div>
            <p className="text-xs text-gray-400 mb-2">
              Eligible Branches
            </p>

            {eligibleBranches.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {eligibleBranches.map(
                  (branch, index) => (
                    <TagPill
                      key={`${branch}-${index}`}
                      variant="blue"
                    >
                      {branch}
                    </TagPill>
                  )
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                All branches
              </p>
            )}
          </div>

          {/* BATCHES */}
          <div>
            <p className="text-xs text-gray-400 mb-2">
              Eligible Graduation Batches
            </p>

            {eligibleBatches.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {eligibleBatches.map(
                  (batch, index) => (
                    <TagPill
                      key={`${batch}-${index}`}
                      variant="purple"
                    >
                      {batch}
                    </TagPill>
                  )
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                All batches
              </p>
            )}
          </div>
        </div>
      </section>

      {/* BATTLE ARENA */}
      <section
        className="
          bg-gradient-to-br
          from-orange-50
          to-yellow-50
          border
          border-orange-100
          rounded-2xl
          p-6
          shadow-sm
        "
      >
        <div className="flex items-center gap-2 mb-4">
          <Trophy
            size={20}
            className="text-orange-600"
          />

          <h3 className="font-bold text-gray-800">
            Battle Arena Eligibility
          </h3>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">
              Minimum Level
            </p>

            <p className="text-2xl font-bold text-orange-600 mt-1">
              {job.minimumBattleArenaLevel || 0}
            </p>
          </div>

          <Trophy
            size={42}
            className="text-orange-300"
          />
        </div>

        <p className="text-xs text-gray-500 leading-5 mt-4">
          Candidates below this Battle Arena
          level may require a valid eligibility
          code to bypass the requirement.
        </p>
      </section>

      {/* CATEGORY */}
      {job.category && (
        <section
          className="
            bg-white
            border
            border-gray-100
            rounded-2xl
            p-6
            shadow-sm
          "
        >
          <h3 className="font-bold text-gray-800 mb-4">
            Job Category
          </h3>

          <TagPill variant="purple">
            {job.category}
          </TagPill>
        </section>
      )}
    </aside>
  );
};

export default JobSidebar;