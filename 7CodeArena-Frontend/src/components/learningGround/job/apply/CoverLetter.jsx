const CoverLetter = ({
  formData,
  handleChange,
}) => {
  return (
    <section>

      <label className="label mb-2">
        <span className="label-text font-medium">
          Cover Letter
        </span>
      </label>

      <textarea
        name="coverLetter"
        value={formData.coverLetter}
        onChange={handleChange}
        placeholder="Tell the recruiter why you are a good fit for this role..."
        className="
          textarea
          textarea-bordered
          w-full
          min-h-40
        "
      />

    </section>
  );
};

export default CoverLetter;