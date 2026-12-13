// src/pages/learningGround/login/LoginNoticeBar.jsx

const LoginNoticeContent = () => (
  <div className="flex items-center whitespace-nowrap">

    <span className="mx-5 flex items-center gap-1.5">
      <span className="text-xl">
        🛡️
      </span>

      <strong className="text-red-700">
        Security Alert:
      </strong>

      <span>
        For your safety, we{" "}
        <span className="text-red-700 font-semibold">
          never ask for your password
        </span>{" "}
        via email or phone. Only log in through
        this official portal.
      </span>
    </span>

    <span className="mx-5 flex items-center gap-1.5">
      <span className="text-xl">
        🔒
      </span>

      <strong className="text-red-700">
        Connection Tip:
      </strong>

      <span>
        Ensure you are accessing this site via a{" "}
        <span className="text-red-700 font-semibold">
          secure connection (HTTPS)
        </span>
        . Do not save your password on public
        computers.
      </span>
    </span>

  </div>
);

const LoginNoticeBar = () => {
  return (
    <div className="
      login-notice-bar
      mt-2
      bg-[#f8e4b3]
      border-b
      border-[#f1d07c]
      text-black
      py-2
      overflow-hidden
      w-full
      relative
    ">
      <div className="
        animate-marquee
        hover:[animation-play-state:paused]
      ">
        <LoginNoticeContent />

        <LoginNoticeContent />
      </div>
    </div>
  );
};

export default LoginNoticeBar;