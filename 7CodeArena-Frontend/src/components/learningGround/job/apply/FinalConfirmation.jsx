import {
  ShieldCheck,
} from "lucide-react";

const FinalConfirmation = () => {
  return (
    <div className="mt-8 pt-6 border-t">

      <div
        className="
          bg-gray-50
          border
          border-gray-200
          rounded-xl
          p-4
        "
      >

        <div className="flex items-start gap-3">

          <ShieldCheck
            size={18}
            className="
              text-indigo-600
              shrink-0
              mt-0.5
            "
          />

          <p className="text-xs text-gray-500 leading-5">
            By submitting this application, you confirm that the
            information provided by you is accurate and complete.
            You understand that the information may be used for
            evaluating your application.
          </p>

        </div>

      </div>
    </div>
  );
};

export default FinalConfirmation;