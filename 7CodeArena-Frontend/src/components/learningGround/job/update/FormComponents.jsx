import { Controller } from "react-hook-form";

// =====================================================
// SECTION CARD
// =====================================================

export function SectionCard({
  title,
  description,
  children,
  accent = "purple",
}) {
  const accentClasses = {
    purple:
      "text-purple-300 border-purple-400/20",

    green:
      "text-emerald-300 border-emerald-400/20",

    blue:
      "text-blue-300 border-blue-400/20",

    yellow:
      "text-yellow-300 border-yellow-400/20",

    orange:
      "text-orange-300 border-orange-400/20",

    pink:
      "text-pink-300 border-pink-400/20",

    cyan:
      "text-cyan-300 border-cyan-400/20",

    indigo:
      "text-indigo-300 border-indigo-400/20",
  };

  return (
    <section
      className={`
        rounded-2xl
        border
        ${accentClasses[accent]}
        bg-white/[0.06]
        backdrop-blur-xl
        shadow-2xl
        overflow-hidden
      `}
    >
      <div className="px-6 md:px-8 py-5 border-b border-white/10">
        <h2
          className={`
            text-xl
            md:text-2xl
            font-bold
            ${accentClasses[accent].split(" ")[0]}
          `}
        >
          {title}
        </h2>

        {description && (
          <p className="text-sm text-gray-400 mt-1">
            {description}
          </p>
        )}
      </div>

      <div className="p-6 md:p-8">
        {children}
      </div>
    </section>
  );
}

// =====================================================
// FIELD LABEL
// =====================================================

export function FieldLabel({
  children,
  required = false,
  hint,
}) {
  return (
    <div className="mb-2">
      <label className="text-sm font-medium text-gray-200">
        {children}

        {required && (
          <span className="text-red-400 ml-1">
            *
          </span>
        )}
      </label>

      {hint && (
        <p className="text-xs text-gray-500 mt-1">
          {hint}
        </p>
      )}
    </div>
  );
}

// =====================================================
// INPUT
// =====================================================

export function Input({
  label,
  required,
  hint,
  error,
  ...props
}) {
  return (
    <div>
      <FieldLabel
        required={required}
        hint={hint}
      >
        {label}
      </FieldLabel>

      <input
        {...props}
        className={`
          w-full
          h-12
          px-4
          rounded-xl
          bg-white/[0.07]
          border
          ${
            error
              ? "border-red-400/70"
              : "border-white/10"
          }
          text-white
          placeholder:text-gray-500
          outline-none
          transition
          focus:border-purple-400/70
          focus:ring-2
          focus:ring-purple-500/10
        `}
      />

      {error && (
        <p className="text-xs text-red-400 mt-1.5">
          {error}
        </p>
      )}
    </div>
  );
}

// =====================================================
// SELECT
// =====================================================

export function Select({
  label,
  required,
  hint,
  error,
  children,
  ...props
}) {
  return (
    <div>
      <FieldLabel
        required={required}
        hint={hint}
      >
        {label}
      </FieldLabel>

      <select
        {...props}
        className={`
          w-full
          h-12
          px-4
          rounded-xl
          bg-[#171329]
          border
          ${
            error
              ? "border-red-400/70"
              : "border-white/10"
          }
          text-white
          outline-none
          cursor-pointer
          focus:border-purple-400/70
          focus:ring-2
          focus:ring-purple-500/10
        `}
      >
        {children}
      </select>

      {error && (
        <p className="text-xs text-red-400 mt-1.5">
          {error}
        </p>
      )}
    </div>
  );
}

// =====================================================
// TEXTAREA
// =====================================================

export function Textarea({
  label,
  required,
  hint,
  error,
  className = "",
  ...props
}) {
  return (
    <div>
      <FieldLabel
        required={required}
        hint={hint}
      >
        {label}
      </FieldLabel>

      <textarea
        {...props}
        className={`
          w-full
          px-4
          py-4
          rounded-xl
          bg-white/[0.07]
          border
          ${
            error
              ? "border-red-400/70"
              : "border-white/10"
          }
          text-white
          placeholder:text-gray-500
          outline-none
          resize-y
          min-h-[150px]
          transition
          focus:border-purple-400/70
          focus:ring-2
          focus:ring-purple-500/10
          ${className}
        `}
      />

      {error && (
        <p className="text-xs text-red-400 mt-1.5">
          {error}
        </p>
      )}
    </div>
  );
}

// =====================================================
// MULTI SELECT GRID
// =====================================================

export function MultiSelectGrid({
  label,
  options,
  value = [],
  onChange,
  hint,
  columns = 2,
}) {
  const toggleOption = (option) => {
    const current = Array.isArray(value)
      ? value
      : [];

    if (current.includes(option)) {
      onChange(
        current.filter(
          (item) => item !== option
        )
      );
    } else {
      onChange([
        ...current,
        option,
      ]);
    }
  };

  const selectAll = () => {
    onChange([...options]);
  };

  const clearAll = () => {
    onChange([]);
  };

  const gridClass =
    columns === 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : columns === 3
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      : "grid-cols-1 sm:grid-cols-2";

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-3">
        <FieldLabel hint={hint}>
          {label}
        </FieldLabel>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={selectAll}
            className="
              text-xs
              px-3
              py-1.5
              rounded-lg
              bg-white/5
              border
              border-white/10
              text-gray-300
              hover:bg-white/10
              transition
            "
          >
            Select All
          </button>

          <button
            type="button"
            onClick={clearAll}
            className="
              text-xs
              px-3
              py-1.5
              rounded-lg
              bg-white/5
              border
              border-white/10
              text-gray-400
              hover:bg-white/10
              transition
            "
          >
            Clear
          </button>
        </div>
      </div>

      <div
        className={`${gridClass} grid gap-3`}
      >
        {options.map((option) => {
          const selected =
            value.includes(option);

          return (
            <button
              key={option}
              type="button"
              onClick={() =>
                toggleOption(option)
              }
              className={`
                group
                min-h-[48px]
                px-4
                py-3
                rounded-xl
                border
                flex
                items-center
                gap-3
                text-left
                transition-all
                duration-200
                ${
                  selected
                    ? "bg-purple-500/15 border-purple-400/60 shadow-lg shadow-purple-900/20"
                    : "bg-white/[0.035] border-white/10 hover:bg-white/[0.07] hover:border-white/20"
                }
              `}
            >
              <span
                className={`
                  w-5
                  h-5
                  rounded-md
                  flex
                  items-center
                  justify-center
                  border
                  shrink-0
                  transition
                  ${
                    selected
                      ? "bg-purple-500 border-purple-400 text-white"
                      : "border-gray-500 bg-transparent"
                  }
                `}
              >
                {selected && (
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    className="w-3.5 h-3.5"
                  >
                    <path
                      d="M5 10.5L8.2 13.5L15 6.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>

              <span
                className={`
                  text-sm
                  ${
                    selected
                      ? "text-white font-medium"
                      : "text-gray-300"
                  }
                `}
              >
                {option}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 text-xs text-gray-500">
        {value.length} selected
      </div>
    </div>
  );
}

// =====================================================
// ARRAY TEXTAREA
// =====================================================

export function ArrayTextarea({
  control,
  name,
  label,
  placeholder,
  hint,
}) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const value = Array.isArray(
          field.value
        )
          ? field.value.join("\n")
          : "";

        return (
          <Textarea
            label={label}
            hint={hint}
            value={value}
            onChange={(e) => {
              const lines =
                e.target.value.split("\n");

              field.onChange(lines);
            }}
            placeholder={placeholder}
            className="min-h-[190px]"
          />
        );
      }}
    />
  );
}