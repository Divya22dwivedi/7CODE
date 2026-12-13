// src/pages/learningGround/login/LoginSocialLogin.jsx

import {
  SOCIAL_LOGOS,
} from "./loginConstants";

const LoginSocialLogin = ({
  onDevelopment,
  onGoogle,
  onGithub,
  onInstagram,
  onSnapchat,
  onFacebook,
  onDiscord,
}) => {
  const handlerByKey = {
    google: onGoogle,
    github: onGithub,
    instagram: onInstagram,
    snapchat: onSnapchat,
    facebook: onFacebook,
    discord: onDiscord,
  };

  const buttons = [
    {
      key: "google",
      src: SOCIAL_LOGOS.google,
      alt: "Google",
      size: "h-8 w-8",
      hover: "group-hover:scale-120",
    },
    {
      key: "github",
      src: SOCIAL_LOGOS.github,
      alt: "GitHub",
      size: "h-9 w-9",
      hover: "group-hover:scale-130",
    },
    {
      key: "instagram",
      src: SOCIAL_LOGOS.instagram,
      alt: "Instagram",
      size: "h-7 w-7",
      hover: "group-hover:scale-130",
    },
    {
      key: "snapchat",
      src: SOCIAL_LOGOS.snapchat,
      alt: "Snapchat",
      size: "h-7 w-7",
      hover: "group-hover:scale-130",
    },
    {
      key: "facebook",
      src: SOCIAL_LOGOS.facebook,
      alt: "Facebook",
      size: "h-9 w-9",
      hover: "group-hover:scale-120",
    },
    {
      key: "discord",
      src: SOCIAL_LOGOS.discord,
      alt: "Discord",
      size: "h-9 w-9",
      hover: "group-hover:scale-120",
    },
  ];

  return (
    <div className="flex items-center gap-1">
      {buttons.map((button) => (
        <button
          key={button.key}
          type="button"
          onClick={handlerByKey[button.key] || onDevelopment}
          className="
            btn
            btn-circle
            btn-ghost
            h-10
            w-10
            p-0
            opacity-75
            hover:opacity-100
            transition-opacity
            group
          "
        >
          <img
            src={button.src}
            alt={button.alt}
            className={`
              ${button.size}
              transform
              transition-transform
              duration-300
              ease-out
              ${button.hover}
            `}
          />
        </button>
      ))}
    </div>
  );
};

export default LoginSocialLogin;