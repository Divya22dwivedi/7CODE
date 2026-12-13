// src/pages/learningGround/login/loginConstants.js

export const CODEARENA_LOGO =
  "/7CodeArenaLogo2.webp";

export const SOCIAL_LOGOS = {
  google: "/googlePlus.svg",
  github: "/github.svg",
  instagram: "/instagram.webp",
  snapchat: "/snapchat.svg",
  facebook: "/facebook.svg",
  discord: "/discord.svg",
};

export const TURNSTILE_SITE_KEY =
  import.meta.env.VITE_TURNSTILE_SITE_KEY ||
  (import.meta.env.DEV
    ? "1x00000000000000000000AA"
    : "0x4AAAAAACMR2LnvAcIFSDJf");