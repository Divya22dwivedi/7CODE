import { CheckCircle2 } from "lucide-react";

export const InfoItem = ({ icon: Icon, label, value }) => {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return null;
  }

  return (
    <div className="flex gap-3">
      <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
        <Icon
          size={18}
          className="text-indigo-600"
        />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-gray-400">
          {label}
        </p>

        <p className="text-sm font-semibold text-gray-700 mt-0.5 break-words">
          {value}
        </p>
      </div>
    </div>
  );
};

export const TagPill = ({
  children,
  variant = "indigo",
}) => {
  const variants = {
    indigo:
      "bg-indigo-50 text-indigo-600 border-indigo-100",

    purple:
      "bg-purple-50 text-purple-600 border-purple-100",

    green:
      "bg-emerald-50 text-emerald-600 border-emerald-100",

    yellow:
      "bg-yellow-50 text-yellow-700 border-yellow-100",

    orange:
      "bg-orange-50 text-orange-600 border-orange-100",

    blue:
      "bg-blue-50 text-blue-600 border-blue-100",
  };

  return (
    <span
      className={`
        inline-flex
        items-center
        text-xs
        font-medium
        px-3
        py-1.5
        rounded-full
        border
        ${variants[variant] || variants.indigo}
      `}
    >
      {children}
    </span>
  );
};

export const ContentCard = ({
  title,
  icon: Icon,
  children,
}) => {
  return (
    <section
      className="
        bg-white
        border
        border-gray-100
        rounded-2xl
        p-6
        md:p-8
        shadow-sm
      "
    >
      <div className="flex items-center gap-2 mb-5">
        {Icon && (
          <Icon
            size={20}
            className="text-indigo-600"
          />
        )}

        <h2 className="text-lg font-bold text-gray-800">
          {title}
        </h2>
      </div>

      {children}
    </section>
  );
};

export const BulletList = ({
  items = [],
  iconColor = "text-indigo-600",
}) => {
  const cleanItems = items.filter(
    (item) =>
      item !== null &&
      item !== undefined &&
      String(item).trim() !== ""
  );

  if (!cleanItems.length) {
    return null;
  }

  return (
    <ul className="space-y-3">
      {cleanItems.map((item, index) => (
        <li
          key={`${item}-${index}`}
          className="
            flex
            gap-3
            text-sm
            text-gray-600
            leading-6
          "
        >
          <CheckCircle2
            size={17}
            className={`
              ${iconColor}
              shrink-0
              mt-1
            `}
          />

          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
};