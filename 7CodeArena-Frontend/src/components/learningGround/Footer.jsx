import { ChevronRight, Mail, MapPin, MessageCircle } from "lucide-react";
import { NavLink } from "react-router";

const navigationLinks = [
  { label: "Explore", href: "/explore7" },
  { label: "7Problems", href: "/7problem" },
  { label: "7Course", href: "/7course" },
  { label: "Battle/Arena", href: "/game" },
  { label: "7Jobs", href: "/7jobs" },
  { label: "7Certify", href: "/certify" },
];

const followUsOnLinks = [
  {
    label: "Instagram",
    icon: "/icons/instagram.svg",
    link: "https://www.instagram.com/7codearena/",
  },
  {
    label: "Facebook",
    icon: "/icons/facebook.svg",
    link: "https://www.facebook.com/people/7CodeArena/61575742351315/",
  },
  {
    label: "LinkedIn",
    icon: "/icons/linkedin.svg",
    link: "https://www.linkedin.com/company/7codearena/",
  },
  {
    label: "X (Twitter)",
    icon: "/icons/twitter.svg",
    link: "https://twitter.com/7codearena",
  },
];

const channelLinks = [
  {
    label: "Telegram",
    subtitle: "Get latest updates",
    icon: "/icons/telegram.svg",
    link: "https://t.me/official_7codearena",
  },
  {
    label: "WhatsApp",
    subtitle: "Community Support",
    icon: "/icons/whatsapp.svg",
    link: "https://whatsapp.com/channel/0029Vb7WpkRCsU9U6gy4m109",
  },
];

const legalLinks = [
  { label: "Terms of Service", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy/policy" },
  { label: "Refund Policy", href: "/refund/policy" },
  { label: "Cookie Policy", href: "/cookie/policy" },
];

const supportLinks = [
  { label: "Help Center", href: "/help" },
  { label: "Students", href: "/students" },
  { label: "Bug Bounty", href: "/bugbounty" },
  { label: "Careers", href: "/join/team" },
];

function FooterHeading({ children }) {
  return (
    <div className="mb-4">
      <h2 className="footer-column-title text-sm font-extrabold uppercase tracking-[0.16em]">
        {children}
      </h2>
      <span
        aria-hidden="true"
        className="footer-accent-bar mt-2.5 block h-[3px] w-10 rounded-full"
      />
    </div>
  );
}

function FooterLink({ href, children }) {
  const classNames =
    "group flex items-center justify-between gap-3 border-b border-slate-200 py-3 text-sm text-slate-700 transition-colors hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 rounded";

  const inner = (
    <>
      <span>{children}</span>
      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-all duration-200 group-hover:translate-x-1 group-hover:text-blue-600" />
    </>
  );

  if (href.startsWith("/#")) {
    return (
      <a href={href} className={classNames}>
        {inner}
      </a>
    );
  }

  return (
    <NavLink to={href} className={classNames}>
      {inner}
    </NavLink>
  );
}

function ContactRow({ icon, children }) {
  return (
    <li className="flex items-start gap-3">
      <span className="footer-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
        {icon}
      </span>
      <div className="pt-2 text-sm leading-relaxed text-slate-700">
        {children}
      </div>
    </li>
  );
}

function GlobeDecoration({ variant }) {
  const dark = variant === "dark";
  const dotFill = dark ? "#3b82f6" : "#60a5fa";
  const sphereOpacity = dark ? 0.9 : 0.55;
  const line = dark ? "#38bdf8" : "#93c5fd";
  const lineSoft = dark ? "#2563eb" : "#bfdbfe";
  const orbit = dark ? "#93c5fd" : "#cbd5e1";
  const accent = dark ? "#fb923c" : "#fdba74";
  const nodeBlue = dark ? "#60a5fa" : "#3b82f6";
  const nodeAccent = dark ? "#fb923c" : "#f97316";
  const blueGlow = dark ? "drop-shadow(0 0 6px rgba(59,130,246,0.9))" : "none";
  const accentGlow = dark ? "drop-shadow(0 0 6px rgba(249,115,22,0.85))" : "none";
  const positionClasses = dark
    ? "-top-10 right-[-170px] h-[560px] w-[560px]"
    : "-top-24 right-[-140px] h-[520px] w-[520px]";

  return (
    <div
      aria-hidden="true"
      className={`footer-globe footer-globe-${variant} ${positionClasses}`}
    >
      <svg viewBox="0 0 400 400" className="h-full w-full">
        <defs>
          <pattern
            id={`fg-dots-${variant}`}
            width="9"
            height="9"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2.5" cy="2.5" r="1.5" fill={dotFill} />
          </pattern>
          <clipPath id={`fg-clip-${variant}`}>
            <circle cx="200" cy="200" r="150" />
          </clipPath>
        </defs>

        <circle
          cx="200"
          cy="200"
          r="150"
          fill={`url(#fg-dots-${variant})`}
          opacity={sphereOpacity}
          style={{ filter: blueGlow }}
        />

        <g
          clipPath={`url(#fg-clip-${variant})`}
          opacity={dark ? 0.7 : 0.45}
        >
          <ellipse
            cx="200"
            cy="200"
            rx="150"
            ry="60"
            fill="none"
            stroke={line}
            strokeWidth="1.5"
          />
          <ellipse
            cx="200"
            cy="200"
            rx="150"
            ry="110"
            fill="none"
            stroke={lineSoft}
            strokeWidth="1.5"
          />
          <ellipse
            cx="200"
            cy="200"
            rx="60"
            ry="150"
            fill="none"
            stroke={line}
            strokeWidth="1.5"
          />
          <ellipse
            cx="200"
            cy="200"
            rx="110"
            ry="150"
            fill="none"
            stroke={lineSoft}
            strokeWidth="1.5"
          />
        </g>

        <path
          d="M8 330 C120 250 300 268 396 150"
          fill="none"
          stroke={orbit}
          strokeWidth="1.5"
          strokeDasharray="4 7"
          opacity="0.85"
          style={{ filter: blueGlow }}
        />
        <path
          d="M24 388 C160 330 300 336 398 232"
          fill="none"
          stroke={accent}
          strokeWidth="2"
          strokeDasharray="5 7"
          opacity={dark ? 1 : 0.75}
          style={{ filter: accentGlow }}
        />
        {dark && (
          <path
            d="M316 10 C356 96 336 208 258 292"
            fill="none"
            stroke={accent}
            strokeWidth="3"
            opacity="0.9"
            style={{ filter: accentGlow }}
          />
        )}
        {dark && (
          <path
            d="M12 300 C110 232 236 224 330 148"
            fill="none"
            stroke={line}
            strokeWidth="2"
            opacity="0.8"
            style={{ filter: blueGlow }}
          />
        )}

        <circle cx="128" cy="262" r="6" fill={nodeBlue} style={{ filter: blueGlow }} />
        <circle cx="70" cy="342" r="5" fill={nodeAccent} style={{ filter: accentGlow }} />
        <circle cx="316" cy="122" r="5" fill={nodeAccent} style={{ filter: accentGlow }} />
        <circle cx="384" cy="60" r="6" fill={nodeAccent} style={{ filter: accentGlow }} />
        <circle cx="266" cy="316" r="4" fill={nodeBlue} style={{ filter: blueGlow }} />
        <circle cx="348" cy="216" r="5" fill={nodeBlue} style={{ filter: blueGlow }} />
      </svg>
    </div>
  );
}

function wavePathD({
  y,
  amp,
  phase = 0,
  x0 = 0,
  x1 = 1440,
  wavelength = 360,
  closeY = null,
}) {
  const periods = (x1 - x0) / wavelength;
  const segments = Math.max(8, Math.round(periods * 8));
  const pts = [];
  for (let i = 0; i <= segments; i += 1) {
    const x = x0 + ((x1 - x0) * i) / segments;
    const t = i / segments;
    pts.push([x, y - amp * Math.sin(2 * Math.PI * (t * periods + phase))]);
  }
  const r = (n) => Math.round(n * 100) / 100;
  let d = `M${r(pts[0][0])},${r(pts[0][1])}`;
  for (let i = 0; i < segments; i += 1) {
    const prev = pts[Math.max(i - 1, 0)];
    const curr = pts[i];
    const next = pts[i + 1];
    const after = pts[Math.min(i + 2, segments)];
    const c1x = curr[0] + (next[0] - prev[0]) / 6;
    const c1y = curr[1] + (next[1] - prev[1]) / 6;
    const c2x = next[0] - (after[0] - curr[0]) / 6;
    const c2y = next[1] - (after[1] - curr[1]) / 6;
    d += ` C${r(c1x)},${r(c1y)} ${r(c2x)},${r(c2y)} ${r(next[0])},${r(next[1])}`;
  }
  if (closeY !== null) {
    d += ` L${r(x1)},${closeY} L${r(x0)},${closeY} Z`;
  }
  return d;
}

function waveValues(makeD, startPhase = 0, steps = 8, direction = 1) {
  const values = [];
  for (let k = 0; k < steps; k += 1) {
    values.push(makeD(startPhase + (direction * k) / steps));
  }
  values.push(values[0]);
  return values.join(";");
}

function WaveFlow({ makeD, dur, startPhase = 0, direction = 1 }) {
  return (
    <animate
      attributeName="d"
      dur={dur}
      repeatCount="indefinite"
      values={waveValues(makeD, startPhase, 8, direction)}
    />
  );
}

function LightWavesSvg() {
  const fillBack = (p) => wavePathD({ y: 172, amp: 18, phase: p, closeY: 240 });
  const fillMid = (p) => wavePathD({ y: 193, amp: 20, phase: p, closeY: 240 });
  const fillFront = (p) => wavePathD({ y: 211, amp: 18, phase: p, closeY: 240 });
  const crest = (p) => wavePathD({ y: 174, amp: 22, phase: p });
  const accent = (p) => wavePathD({ y: 171, amp: 14, phase: p, x0: 800 });

  return (
    <svg viewBox="0 0 1440 240" preserveAspectRatio="none" className="h-full w-full">
      <defs>
        <linearGradient id="fw-light-1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="55%" stopColor="#bfdbfe" />
          <stop offset="100%" stopColor="#c0aafe" />
        </linearGradient>
        <linearGradient id="fw-light-2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="60%" stopColor="#93c5fd" />
          <stop offset="100%" stopColor="#383acf" />
        </linearGradient>
      </defs>
      <path d={fillBack(0)} fill="url(#fw-light-1)" opacity="0.5">
        <WaveFlow makeD={fillBack} dur="3.2s" />
      </path>
      <path d={fillMid(0.35)} fill="url(#fw-light-2)" opacity="0.32">
        <WaveFlow makeD={fillMid} dur="2.6s" startPhase={0.35} direction={-1} />
      </path>
      <path d={fillFront(0.65)} fill="url(#fw-light-1)" opacity="0.6">
        <WaveFlow makeD={fillFront} dur="2.2s" startPhase={0.65} />
      </path>
      <path
        d={crest(0.15)}
        fill="none"
        stroke="url(#fw-light-2)"
        strokeWidth="3"
        opacity="0.85"
        style={{ filter: "drop-shadow(0 2px 6px rgba(59,130,246,0.35))" }}
      >
        <WaveFlow makeD={crest} dur="2.8s" startPhase={0.15} />
      </path>
      <path
        d={accent(0.5)}
        fill="none"
        stroke="#3244e6"
        strokeWidth="2.5"
        opacity="0.85"
        style={{ filter: "drop-shadow(0 2px 6px rgba(249,115,22,0.35))" }}
      >
        <WaveFlow makeD={accent} dur="3s" startPhase={0.5} direction={-1} />
      </path>
    </svg>
  );
}

function DarkWavesSvg() {
  const fillBack = (p) => wavePathD({ y: 173, amp: 18, phase: p, closeY: 240 });
  const fillMid = (p) => wavePathD({ y: 194, amp: 18, phase: p, closeY: 240 });
  const crestA = (p) =>
    wavePathD({ y: 174, amp: 20, phase: p, x0: -20, x1: 1460 });
  const crestB = (p) =>
    wavePathD({ y: 182, amp: 18, phase: p, x0: -20, x1: 1460 });
  const crestC = (p) =>
    wavePathD({ y: 165, amp: 16, phase: p, x0: -20, x1: 1460 });
  const accent = (p) =>
    wavePathD({ y: 171, amp: 14, phase: p, x0: 860, x1: 1460 });

  return (
    <svg viewBox="0 0 1440 240" preserveAspectRatio="none" className="h-full w-full">
      <defs>
        <linearGradient id="fw-dark-1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#2563eb" />
          <stop offset="80%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fb923c" />
        </linearGradient>
        <linearGradient id="fw-dark-2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="60%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
        <filter
          id="fw-dark-glow"
          x="-10%"
          y="-60%"
          width="120%"
          height="260%"
        >
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <path d={fillBack(0)} fill="url(#fw-dark-1)" opacity="0.16">
        <WaveFlow makeD={fillBack} dur="3.2s" />
      </path>
      <path d={fillMid(0.4)} fill="url(#fw-dark-2)" opacity="0.14">
        <WaveFlow makeD={fillMid} dur="2.6s" startPhase={0.4} direction={-1} />
      </path>

      <g filter="url(#fw-dark-glow)">
        <path d={crestA(0.1)} fill="none" stroke="url(#fw-dark-1)" strokeWidth="3.5">
          <WaveFlow makeD={crestA} dur="2.4s" startPhase={0.1} />
        </path>
        <path
          d={crestB(0.45)}
          fill="none"
          stroke="url(#fw-dark-2)"
          strokeWidth="2.5"
          opacity="0.9"
        >
          <WaveFlow makeD={crestB} dur="3s" startPhase={0.45} direction={-1} />
        </path>
        <path
          d={crestC(0.7)}
          fill="none"
          stroke="url(#fw-dark-1)"
          strokeWidth="1.5"
          opacity="0.55"
        >
          <WaveFlow makeD={crestC} dur="3.6s" startPhase={0.7} />
        </path>
        <path
          d={accent(0.5)}
          fill="none"
          stroke="#fb923c"
          strokeWidth="2"
          opacity="0.9"
        >
          <WaveFlow makeD={accent} dur="3s" startPhase={0.5} direction={-1} />
        </path>
      </g>
    </svg>
  );
}

function WavesDecoration({ variant }) {
  return (
    <div
      aria-hidden="true"
      className={`footer-waves footer-waves-${variant} pointer-events-none absolute inset-x-0 bottom-0 h-44 sm:h-56`}
    >
      {variant === "dark" ? <DarkWavesSvg /> : <LightWavesSvg />}
    </div>
  );
}

function Footer() {
  return (
    <footer className="login-footer relative mt-auto overflow-hidden border-t border-slate-200 bg-white text-slate-800">
      <div aria-hidden="true" className="footer-glow footer-glow-light" />
      <div aria-hidden="true" className="footer-glow footer-glow-dark" />
      <GlobeDecoration variant="light" />
      <GlobeDecoration variant="dark" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-10 lg:pt-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr] lg:gap-8">
          <section className="max-w-md">
            <NavLink
              to="/"
              aria-label="7CodeArena home"
              className="inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <img
                src="/7CodeArenaLogo.webp"
                alt="7CodeArena"
                className="footer-logo h-16 w-auto shrink-0 object-contain md:h-20"
              />
              <span>
                <span className="footer-brand-text block text-2xl leading-none font-extrabold tracking-tight md:text-3xl">
                  7CODE<span className="footer-arena">ARENA</span>
                </span>
                <span className="mt-1.5 block text-[11px] font-semibold tracking-[0.42em] text-slate-500">
                  PRIVATE LIMITED
                </span>
              </span>
            </NavLink>

            <p className="mt-6 max-w-sm text-sm leading-relaxed text-slate-600">
              Building communities, skills, and opportunities for the next
              generation of coders, creators, and problem solvers.
            </p>

            <ul className="mt-6 space-y-4">
              <ContactRow icon={<MapPin className="h-5 w-5" />}>
                Nawab Ganj, Katra, Patna City, Sampatchak, Patna - 800008, Bihar
              </ContactRow>
              <ContactRow icon={<Mail className="h-5 w-5" />}>
                <a
                  href="mailto:support@7codearena.com"
                  className="hover:text-blue-600"
                >
                  support@7codearena.com
                </a>
              </ContactRow>
              <ContactRow icon={<MessageCircle className="h-5 w-5" />}>
                <a
                  href="https://wa.me/919279666140"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600"
                >
                  +91 92796 66140
                </a>
                <span className="block text-xs text-slate-500 italic">
                  (WhatsApp only)
                </span>
              </ContactRow>
            </ul>
          </section>

          <section className="lg:border-l lg:border-slate-200 lg:pl-8">
            <FooterHeading>Navigation</FooterHeading>
            <nav aria-label="Footer navigation">
              {navigationLinks.map((item) => (
                <FooterLink key={item.label} href={item.href}>
                  {item.label}
                </FooterLink>
              ))}
            </nav>
          </section>

          <section className="lg:border-l lg:border-slate-200 lg:pl-8">
            <FooterHeading>Legal</FooterHeading>
            <nav aria-label="Legal navigation">
              {legalLinks.map((item) => (
                <FooterLink key={item.label} href={item.href}>
                  {item.label}
                </FooterLink>
              ))}
            </nav>
          </section>

          <section className="lg:border-l lg:border-slate-200 lg:pl-8">
            <FooterHeading>Support</FooterHeading>
            <nav aria-label="Support navigation">
              {supportLinks.map((item) => (
                <FooterLink key={item.label} href={item.href}>
                  {item.label}
                </FooterLink>
              ))}
            </nav>
          </section>
        </div>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:mt-14">
          <section>
            <FooterHeading>Follow us On</FooterHeading>
            <div className="flex flex-wrap gap-4">
              {followUsOnLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className="group flex w-24 flex-col items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 rounded-xl"
                >
                  <span className="footer-card flex h-16 w-24 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.06)] transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-md">
                    <img
                      src={item.icon}
                      alt=""
                      className="h-8 w-8 object-contain transition-transform duration-200 group-hover:scale-110"
                    />
                  </span>
                  <span className="text-xs font-medium text-slate-700 transition-colors group-hover:text-blue-600">
                    {item.label}
                  </span>
                </a>
              ))}
            </div>
          </section>

          <section>
            <FooterHeading>Join Our Channels</FooterHeading>
            <div className="flex flex-col gap-4 sm:flex-row">
              {channelLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className="footer-card group flex flex-1 items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-[0_1px_3px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                >
                  <span className="footer-channel-icon flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.1)]">
                    <img src={item.icon} alt="" className="h-10 w-10 object-contain" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-slate-800 transition-colors group-hover:text-blue-600">
                      {item.label}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {item.subtitle}
                    </span>
                  </span>
                  <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-slate-400 transition-all duration-200 group-hover:translate-x-1 group-hover:text-blue-600" />
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="relative z-10 mt-14">
        <WavesDecoration variant="light" />
        <WavesDecoration variant="dark" />
        <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 pb-6 text-xs text-slate-600 sm:flex-row sm:px-6 lg:px-10">
          <p>
            © {new Date().getFullYear()} 7CodeArena Private Limited. All Rights
            Reserved.
          </p>
          <p className="flex items-center gap-1 font-medium text-slate-700">
            <span>Battle Today</span>
            <span aria-hidden="true" className="text-slate-400">
              |
            </span>
            <span>Hired Tomorrow</span>
            
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;