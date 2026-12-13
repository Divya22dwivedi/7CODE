import { NavLink, Link } from "react-router";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import Typewriter from "../Typewriter";

const CODEARENA_LOGO = "/7CodeArenaLogo.webp";

/* Exact animated Premium button — shared by desktop bar and mobile menu */
const PremiumButton = ({ onClick }) => {
  return (
    <Link
      to="/premium"
      onClick={onClick}
      className="
        group relative
        select-none cursor-pointer
        p-[1px] inline-block
        overflow-hidden shadow-sm
        rounded-full
        hover:rounded-none
        hover:shadow-lg
        hover:shadow-yellow-500/30
        transition-all duration-300 ease-out
        hover:duration-0
      "
    >
      {/* Rotating Border */}
      <span
        className="
          absolute inset-[-300%]
          animate-[spin_4s_linear_infinite]
          bg-[conic-gradient(from_0deg,transparent_75%,#fcd34d_90%,#fbbf24_95%,#f59e0b_100%)]
          group-hover:hidden
        "
      />

      {/* Button Body */}
      <span
        className="
          relative block
          px-3 py-1
          sm:px-4 sm:py-1.5
          md:px-5 md:py-1.5
          border border-yellow-300/40
          rounded-full
          group-hover:rounded-none
          transition-all duration-300 ease-out
          hover:duration-0
          bg-gradient-to-r
          from-yellow-300
          via-amber-400
          to-yellow-500
          hover:from-yellow-500
          hover:via-amber-400
          hover:to-yellow-300
        "
      >
        <span
          className="
            inline-flex items-center gap-1
            font-noto font-bold
            tracking-wide
            text-yellow-900
            text-xs sm:text-sm
            transform
            transition-transform duration-150 ease-out
            group-hover:scale-110
            group-active:scale-95
          "
        >
          <span className="star-effect">⭐</span>
          Premium
        </span>

        {/* Bottom underline */}
        <span
          className="
            absolute
            left-0 bottom-0
            h-[2.5px]
            w-0 z-10
            bg-gradient-to-r
            from-amber-500
            via-orange-600
            to-amber-700
            transition-all duration-300 ease-out
            group-hover:w-full
          "
        />
      </span>
    </Link>
  );
};

const Header = () => {
  const [showCard, setShowCard] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("login-theme") || "light";
  });

  const isDarkTheme = theme === "dark";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem("login-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
  };

  useEffect(() => {
    const start = setTimeout(() => setShowCard(true), 4000);
    const stop = setTimeout(() => setShowCard(false), 20000);

    return () => {
      clearTimeout(start);
      clearTimeout(stop);
    };
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);

    if (element) {
      // 🚀 Agar header sticky hai aur normal flow me hai, toh offset 0 rakhein
      const headerHeight = 0; 
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }

    setMenuOpen(false);
  };

  const navItem =
    "group relative cursor-pointer px-0.5 py-0.5 " +
    "after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-0 " +
    "after:bg-blue-500 after:transition-all after:duration-300 " +
    "hover:after:w-full";

  const navText =
    "inline-block select-none transform transition-transform duration-300 ease-out " +
    "group-hover:scale-110 group-active:scale-95";

  const mobileNavBtn =
    "w-full text-left px-4 py-3 rounded-lg active:scale-[0.98] transition-all duration-200 " +
    (isDarkTheme ? "hover:bg-white/10" : "hover:bg-blue-50");

  return (
    <header
      data-testid="main-header"
      className={`
        w-full select-none
        sticky top-0 z-50
        border-b
        transition-all duration-500 ease-in-out
        ${
          isDarkTheme
            ? "text-gray-100 border-white/10 bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f172a]"
            : "text-gray-800 border-black/5 bg-gradient-to-r from-[#e0f7fa] via-[#ffffff] to-[#fce4ec] hover:from-[#fce4ec] hover:via-[#ffffff] hover:to-[#e0f7fa]"
        }
      `}
    >
      <div
        className="
          flex items-center justify-between
          py-2 px-4 sm:px-6 md:px-10
          min-h-[64px]
        "
      >
        {/* LEFT – LOGO */}
        <div
          data-testid="logo-container"
          className="
            flex items-center gap-1.5 sm:gap-2
            cursor-pointer
            transition-transform duration-300 ease-out
            hover:scale-105 active:scale-95
            shrink-0
          "
        >
          <img
            src={CODEARENA_LOGO}
            alt="7CodeArena"
            className="
              h-10 w-10 sm:h-12 sm:w-12
              transition-transform duration-300 ease-out
              hover:scale-125
              transform-gpu
              [backface-visibility:hidden]
              [transform-style:preserve-3d]
            "
          />

          <span
            className="
              font-semibold font-montserrat
              text-lg sm:text-xl md:text-2xl
              tracking-tight
              transition-transform duration-300
              hover:scale-105
            "
          >
            7CodeArena
          </span>
        </div>

        {/* RIGHT – DESKTOP NAV & ACTIONS */}
        <div className="hidden xl:flex items-center gap-4 lg:gap-6">
          {/* Premium button cleanly placed before links */}
          <PremiumButton />

          <nav
            data-testid="main-nav"
            className="
              flex items-center
              gap-4 lg:gap-5
              text-sm
              font-noto
            "
          >
            <button
              data-testid="nav-explore"
              onClick={() => scrollToSection("explore")}
              className={navItem}
            >
              <span className={navText}>Explore</span>
            </button>

            <button
              data-testid="nav-battle"
              onClick={() => scrollToSection("battleArena")}
              className={navItem}
            >
              <span className={navText}>Battle/Arena</span>
            </button>


            

            <button
              data-testid="nav-insideus"
              onClick={() => scrollToSection("insideUs")}
              className={navItem}
            >
              <span className={navText}>About Us</span>
            </button>

            <button
              data-testid="nav-feedback"
              onClick={() => scrollToSection("feedback")}
              className={navItem}
            >
              <span className={navText}>Feedback</span>
            </button>

            <NavLink
              data-testid="nav-certify"
              to="/certify"
              className={navItem}
            >
              <span className={navText}>7Certify</span>
            </NavLink>

            {/* Sign in */}
            <div className="relative ml-2">
              <NavLink
                data-testid="signin-link"
                to="/accounts/login"
                className={navItem}
              >
                <span className={navText}>Sign in</span>
              </NavLink>

              {/* Sign-in animated popup */}
              {showCard && (
                <motion.div
                  className="
                    absolute
                    top-8
                    left-1/2
                    -translate-x-1/2
                    bg-white
                    shadow-lg
                    rounded-sm
                    text-sm
                  "
                  animate={{
                    x: [0, -5, 5, -5, 5, 0],
                  }}
                  transition={{
                    duration: 0.4,
                    repeat: Infinity,
                    repeatDelay: 3.6,
                  }}
                >
                  <div
                    className="
                      absolute
                      bg-[#2874F0]
                      -top-1
                      left-1/2
                      -translate-x-1/2
                      w-3 h-3
                      rotate-45
                    "
                  />

                  <NavLink
                    to="/accounts/login"
                    className="
                      block
                      text-center
                      bg-[#2874F0]
                      text-white
                      px-7 py-4
                      rounded-sm
                      font-medium
                      whitespace-nowrap
                    "
                  >
                    Sign in
                  </NavLink>
                </motion.div>
              )}
            </div>

            {/* Theme toggle desktop */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${isDarkTheme ? "light" : "dark"} mode`}
              title={`Switch to ${isDarkTheme ? "light" : "dark"} mode`}
              data-testid="theme-toggle-desktop"
              className={`login-theme-icon cursor-pointer ml-1 ${isDarkTheme ? "login-theme-icon-dark" : ""}`}
            >
              {isDarkTheme ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </nav>
        </div>

        {/* MOBILE CONTROLS */}
        <div className="xl:hidden flex items-center gap-2">
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="
              w-10 h-10
              flex items-center justify-center
              rounded-lg
              hover:bg-black/5
              active:scale-95
              transition-all duration-200
            "
          >
            <div className="w-6 h-5 flex flex-col justify-between">
              <motion.span
                animate={
                  menuOpen
                    ? { rotate: 45, y: 8 }
                    : { rotate: 0, y: 0 }
                }
                className={`block w-full h-[2px] rounded-full origin-center ${
                  isDarkTheme ? "bg-white" : "bg-gray-600"
                }`}
              />
              <motion.span
                animate={
                  menuOpen
                    ? { opacity: 0, x: -10 }
                    : { opacity: 1, x: 0 }
                }
                className={`block w-full h-[2px] rounded-full ${
                  isDarkTheme ? "bg-white" : "bg-gray-600"
                }`}
              />
              <motion.span
                animate={
                  menuOpen
                    ? { rotate: -45, y: -8 }
                    : { rotate: 0, y: 0 }
                }
                className={`block w-full h-[2px] rounded-full origin-center ${
                  isDarkTheme ? "bg-white" : "bg-gray-600"
                }`}
              />
            </div>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${isDarkTheme ? "light" : "dark"} mode`}
            title={`Switch to ${isDarkTheme ? "light" : "dark"} mode`}
            data-testid="theme-toggle"
            className={`login-theme-icon ${isDarkTheme ? "login-theme-icon-dark" : ""}`}
          >
            {isDarkTheme ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className={`
              xl:hidden
              overflow-hidden
              border-t
              backdrop-blur-md
              shadow-lg
              ${
                isDarkTheme
                  ? "border-white/10 bg-[#0f172a]/95"
                  : "border-black/5 bg-white/95"
              }
            `}
          >
            <nav
              data-testid="mobile-nav"
              className="flex flex-col px-5 py-4 gap-1 font-noto"
            >
              <div className="flex justify-center py-2">
                <PremiumButton onClick={() => setMenuOpen(false)} />
              </div>

              <div className="my-2 border-t border-gray-200" />

              <button
                data-testid="mobile-nav-explore"
                onClick={() => scrollToSection("explore")}
                className={mobileNavBtn}
              >
                Explore
              </button>

              <button
                data-testid="mobile-nav-battle"
                onClick={() => scrollToSection("battleArena")}
                className={mobileNavBtn}
              >
                Battle/Arena
              </button>

             

              

              <button
                data-testid="mobile-nav-insideus"
                onClick={() => scrollToSection("insideUs")}
                className={mobileNavBtn}
              >
                About Us
              </button>

              <button
                data-testid="mobile-nav-feedback"
                onClick={() => scrollToSection("feedback")}
                className={mobileNavBtn}
              >
                Feedback
              </button>

              <NavLink
                data-testid="mobile-nav-certify"
                to="/certify"
                onClick={() => setMenuOpen(false)}
                className={mobileNavBtn}
              >
                7Certify
              </NavLink>

              <div className="my-2 border-t border-gray-200" />

              <NavLink
                data-testid="mobile-signin-link"
                to="/accounts/login"
                onClick={() => setMenuOpen(false)}
                className="
                  w-full
                  text-center
                  px-4 py-3
                  rounded-lg
                  bg-[#2874F0]
                  text-white
                  font-medium
                  hover:bg-[#1765d1]
                  active:scale-[0.98]
                  transition-all duration-200
                "
              >
                Sign in
              </NavLink>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;