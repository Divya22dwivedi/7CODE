import {
  SectionCard,
  ArrayTextarea,
} from "./FormComponents";

export default function JobRequirements({
  control,
}) {
  return (
    <SectionCard
      title="Requirements"
      description="Define the qualifications, experience and knowledge required for the role."
      accent="cyan"
    >
      <ArrayTextarea
        control={control}
        name="requirements"
        label="Candidate Requirements"
        hint="One requirement per line."
        placeholder={`Bachelor's degree in Computer Science or related field
Strong knowledge of JavaScript and React
Good understanding of REST APIs
Strong problem-solving skills
Good communication and teamwork skills`}
      />

      <div
        className="
          mt-4
          flex
          items-start
          gap-3
          rounded-xl
          bg-cyan-500/5
          border
          border-cyan-400/10
          p-4
        "
      >
        <span className="text-cyan-300 text-lg">
          ✓
        </span>

        <p className="text-sm text-gray-400">
          Keep requirements clear and
          candidate focused. Every line
          becomes a separate requirement.
        </p>
      </div>
    </SectionCard>
  );
}