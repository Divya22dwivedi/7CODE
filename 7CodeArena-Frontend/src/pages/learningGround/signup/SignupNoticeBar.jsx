const SignupNoticeContent = () => (
  <div className="flex items-center whitespace-nowrap">
    <span className="mx-5 flex items-center gap-1.5">
      <span className="text-xl">⚠️</span>

      <strong className="text-red-700">
        Note:
      </strong>

      <span>
        Please use your primary email address;
        <span className="text-red-700 font-semibold">
          {" "}
          temporary emails will prevent future
          account verification.
        </span>
      </span>
    </span>

    <span className="mx-5 flex items-center gap-1.5">
      <span className="text-xl">🔒</span>

      <strong className="text-red-700">
        Privacy:
      </strong>

      <span>
        Your information is
        <span className="text-red-700 font-semibold">
          {" "}
          secure and will never be shared
        </span>{" "}
        without your consent.
      </span>
    </span>

    <span className="mx-5 flex items-center gap-1.5">
      <span className="text-xl">⚖️</span>

      <strong className="text-red-700">
        Terms:
      </strong>

      <span>
        By signing up, you agree to our{" "}
        <a
          href="#"
          className="underline font-medium text-red-700"
        >
          Terms of Service
        </a>{" "}
        and{" "}
        <a
          href="#"
          className="underline font-medium text-red-700"
        >
          Privacy Policy
        </a>
        .
      </span>
    </span>
  </div>
);

const SignupNoticeBar = () => {
  return (
    <div className="signup-notice-bar bg-[#f8e4b3] mt-2 border-b border-[#f1d07c] text-black py-2 overflow-hidden w-full relative">
      <div className="animate-marquee hover:[animation-play-state:paused]">
        <SignupNoticeContent />
        <SignupNoticeContent />
      </div>
    </div>
  );
};

export default SignupNoticeBar;