import {
  SectionCard,
  ArrayTextarea,
} from "./FormComponents";

export default function JobResponsibilities({
  control,
}) {
  return (
    <SectionCard
      title="Responsibilities"
      description="Write each responsibility on a separate line."
      accent="pink"
    >
      <ArrayTextarea
        control={control}
        name="responsibilities"
        label="What will the candidate be responsible for?"
        hint="One responsibility per line. You do not need to add bullets manually."
        placeholder={`Build and maintain scalable web applications
Collaborate with designers and backend engineers
Write clean and maintainable code
Review pull requests and improve code quality
Troubleshoot production issues`}
      />

      <div
        className="
          mt-4
          flex
          items-start
          gap-3
          rounded-xl
          bg-pink-500/5
          border
          border-pink-400/10
          p-4
        "
      >
        <span className="text-pink-300 text-lg">
          ✓
        </span>

        <p className="text-sm text-gray-400">
          Each new line will automatically
          be stored as a separate
          responsibility.
        </p>
      </div>
    </SectionCard>
  );
}