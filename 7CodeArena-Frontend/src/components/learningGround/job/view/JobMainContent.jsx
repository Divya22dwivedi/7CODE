import {
  Building2,
  Briefcase,
  CheckCircle2,
  BookOpen,
  Layers3,
  Award,
} from "lucide-react";

import {
  ContentCard,
  BulletList,
  TagPill,
} from "./ViewJobPrimitives";

const JobMainContent = ({
  job,
  responsibilities,
  requirements,
  skills,
  perks,
}) => {
  return (
    <div className="space-y-6">
      {/* COMPANY DESCRIPTION */}
      {job.companyDescription && (
        <ContentCard
          title="About the Company"
          icon={Building2}
        >
          <p
            className="
              text-sm
              text-gray-600
              leading-7
              whitespace-pre-line
            "
          >
            {job.companyDescription}
          </p>
        </ContentCard>
      )}

      {/* DESCRIPTION */}
      <ContentCard
        title="Job Description"
        icon={Briefcase}
      >
        <p
          className="
            text-sm
            text-gray-600
            leading-7
            whitespace-pre-line
          "
        >
          {job.description ||
            "No description available."}
        </p>
      </ContentCard>

      {/* RESPONSIBILITIES */}
      {responsibilities.length > 0 && (
        <ContentCard
          title="Responsibilities"
          icon={CheckCircle2}
        >
          <BulletList
            items={responsibilities}
          />
        </ContentCard>
      )}

      {/* REQUIREMENTS */}
      {requirements.length > 0 && (
        <ContentCard
          title="Requirements"
          icon={BookOpen}
        >
          <BulletList
            items={requirements}
          />
        </ContentCard>
      )}

      {/* SKILLS */}
      {skills.length > 0 && (
        <ContentCard
          title="Required Skills"
          icon={Layers3}
        >
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <TagPill
                key={`${skill}-${index}`}
                variant="blue"
              >
                {skill}
              </TagPill>
            ))}
          </div>
        </ContentCard>
      )}

      {/* PERKS */}
      {perks.length > 0 && (
        <ContentCard
          title="Perks & Benefits"
          icon={Award}
        >
          <div
            className="
              grid
              sm:grid-cols-2
              gap-3
            "
          >
            {perks.map((perk, index) => (
              <div
                key={`${perk}-${index}`}
                className="
                  flex
                  items-start
                  gap-2
                  text-sm
                  text-gray-600
                "
              >
                <CheckCircle2
                  size={16}
                  className="
                    text-emerald-500
                    shrink-0
                    mt-0.5
                  "
                />

                <span>{perk}</span>
              </div>
            ))}
          </div>
        </ContentCard>
      )}
    </div>
  );
};

export default JobMainContent;