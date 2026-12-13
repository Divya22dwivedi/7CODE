import {
  SectionCard,
  Input,
  Select,
} from "./FormComponents";

import {
  SALARY_CURRENCIES,
} from "./jobConstants";

export default function JobCompensation({
  register,
}) {
  return (
    <SectionCard
      title="Salary & Compensation"
      description="Specify the compensation range offered for this position."
      accent="green"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Input
          label="Minimum Salary"
          type="number"
          min="0"
          placeholder="500000"
          {...register("salaryMin", {
            valueAsNumber: true,
          })}
        />

        <Input
          label="Maximum Salary"
          type="number"
          min="0"
          placeholder="1000000"
          {...register("salaryMax", {
            valueAsNumber: true,
          })}
        />

        <Select
          label="Currency"
          {...register(
            "salaryCurrency"
          )}
        >
          {SALARY_CURRENCIES.map(
            (currency) => (
              <option
                key={currency}
                value={currency}
              >
                {currency}
              </option>
            )
          )}
        </Select>
      </div>
    </SectionCard>
  );
}