import { NavLink, Link, useLocation, useNavigate } from 'react-router';
import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux'; 
import { Plus, Menu, X } from "lucide-react";
import { Moon, Sun } from "lucide-react";
import Typewriter from "./Typewriter";
import socket from "../../utils/socket";

import { logoutUser } from '../../authSlice'; 
import { motion, AnimatePresence } from 'framer-motion';

const CODEARENA_LOGO = "/7CodeArenaLogo.webp"; 

function Header(){
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const [isHovered, setIsHovered] = useState(false);
    const [appearanceOpen, setAppearanceOpen] = useState(false);
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem("login-theme") || "light";
    });

    const isDarkTheme = theme === "dark";

    const [appearance, setAppearance] = useState(() => {
        return localStorage.getItem("appearance") || "Default";
    });

    // Grab the session code from URL if present
    const sessionCode = location.pathname.startsWith("/game") 
        ? new URLSearchParams(location.search).get("code") 
        : null;

    // Flag for UI styling
    const isGamingMode = !!sessionCode;

    const getGradient = () => {
        if (isGamingMode) {
            return isHovered 
                ? 'linear-gradient(90deg, #e0f7fa 0%, #ffffff 50%, #fce4ec 100%)' 
                : 'linear-gradient(90deg, #fce4ec 0%, #ffffff 50%, #e0f7fa 100%)';
        } else {
            return isHovered 
                ? 'linear-gradient(90deg, #fce4ec 0%, #ffffff 50%, #e0f7fa 100%)' 
                : 'linear-gradient(90deg, #fce4ec 0%, #ffffff 50%, #e0f7fa 100%)';
        }
    };
    
    const { isAuthenticated, user, loading } = useSelector((state) => state.auth);
    const isAdminOrSuperAdmin = user?.role === 'admin' || user?.role === 'super_admin';
    const isSuperAdmin = user?.role === 'super_admin';

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
    const dropdownRef = useRef(null);

    const isAuthPage = location.pathname.startsWith('/accounts'); 

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        document.documentElement.style.colorScheme = theme;
        localStorage.setItem("login-theme", theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((currentTheme) =>
            currentTheme === "dark" ? "light" : "dark"
        );
    };

    const statBoxStyle = {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        padding: "4px 10px",
        backgroundColor: "#1a1a1a",
        color: "#fff",
        borderRadius: "8px",
    };

    const gameStatBox = {
        display: "flex",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.6)",
        borderRadius: "6px",
        fontSize: "13px",
        height: "28px",
        boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5)",
        overflow: "hidden"
    };

    const plusIconStyle = {
        color: "#22c55e",
        width: "16px",
        height: "16px",
    };

    const [showCard, setShowCard] = useState(false);
  
    useEffect(() => {
        const start = setTimeout(() => setShowCard(true), 4000);
        const stop = setTimeout(() => setShowCard(false), 20000);
      
        return () => {
            clearTimeout(start);
            clearTimeout(stop);
        };
    }, []);

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

   const handleLogout = async () => {
      try {
          // 1. Backend API call ka wait karein
          await dispatch(logoutUser()).unwrap();
          
          setIsMenuOpen(false);

          if (socket && socket.connected) {
              socket.disconnect();
          }

          // 2. Cross-tab logout trigger karein
          localStorage.setItem("logout-event", Date.now().toString());

      } catch (error) {
          console.error("Logout failed", error);
      }
  };

    const navText =
        "inline-block transform transition-transform duration-300 ease-out " +
        "group-hover:scale-110 group-active:scale-95";

    const navLinkStyles = ({ isActive }) =>
        [
            "group relative h-full flex items-center px-1 cursor-pointer transition-all",
            "after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-0",
            "after:bg-blue-500 after:transition-all after:duration-300",
            "hover:after:w-full",
            isActive
                ? `${isDarkTheme ? "text-white after:bg-white" : "text-black after:bg-black"} font-medium after:w-full`
                : `${isDarkTheme ? "text-white hover:text-slate-200" : "text-gray-700 hover:text-black"} font-medium`
        ].join(" ");

    return (
        <header
            className="border-b select-none border-gray-200 py-1 sticky top-0 transition-all duration-500 ease-in-out"
            style={{
                zIndex: 40,
                background: isDarkTheme
                    ? 'linear-gradient(90deg, #111827 0%, #1f2937 50%, #0f172a 100%)'
                    : getGradient(),
                border: '1px solid rgba(0,0,0,0.05)'
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <style>
                {`
                    @keyframes avatarPulse {
                        0% { opacity: 1; transform: scale(1); }
                        50% { opacity: 0.6; transform: scale(0.95); }
                        100% { opacity: 1; transform: scale(1); }
                    }
                    .animate-avatar-pulse { animation: avatarPulse 1.5s infinite ease-in-out; }
                `}
            </style>

            <nav className="container mx-auto px-3 sm:px-4 flex items-center justify-between h-14">
                <div className="flex items-center gap-6 h-full">
                    <NavLink to="/" className="flex items-center">
                        <div className="group flex items-center gap-2 cursor-pointer transition-transform duration-300 ease-out hover:scale-105 active:scale-95">
                            <img
                                src={CODEARENA_LOGO}
                                alt="7CodeArena"
                                className="h-13 w-13 transition-transform duration-300 ease-out hover:scale-125"
                            />
                        </div>
                    </NavLink>
                    
                    <div className="hidden xl:flex gap-4 text-sm h-14 items-center font-montserrat">
                        <NavLink to="/explore7" className={navLinkStyles}>
                            <span className={navText}>Explore7</span>
                        </NavLink>

                        <NavLink to="/game" className={navLinkStyles}>
                            <span className={navText}>Battle/Arena</span>
                        </NavLink>

                        <NavLink to="/7problem" className={navLinkStyles}>
                            <span className={navText}>7Problem</span>
                        </NavLink>

                        <NavLink to="/7course" className={navLinkStyles}>
                            <span className={navText}>7Course</span>
                        </NavLink>

                        <NavLink to="/7jobs" className={navLinkStyles}>
                            <span className={navText}>7Jobs</span>
                        </NavLink>

                        <NavLink to="/certify" className={navLinkStyles}>
                            <span className={navText}>7Certify</span>
                        </NavLink>
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-4 text-sm h-full">
                    <button
                        type="button"
                        aria-label={isMobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={isMobileNavOpen}
                        onClick={() => setIsMobileNavOpen((open) => !open)}
                        className={`
                            xl:hidden inline-flex items-center justify-center
                            w-11 h-11 rounded-lg transition
                            ${isDarkTheme
                                ? "text-gray-200 hover:bg-white/10 active:bg-white/15"
                                : "text-gray-700 hover:bg-black/5 active:bg-black/10"}
                        `}
                    >
                        {isMobileNavOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>

                    {/* Theme Toggle Button - Now visible on all pages */}
<button
    type="button"
    onClick={toggleTheme}
    aria-label={`Switch to ${isDarkTheme ? "light" : "dark"} mode`}
    title={`Switch to ${isDarkTheme ? "light" : "dark"} mode`}
    className={`login-theme-icon cursor-pointer flex items-center justify-center transition-opacity hover:opacity-80 ${isDarkTheme ? "login-theme-icon-dark text-white" : "text-gray-700"}`}
>
    {isDarkTheme ? <Sun size={19} /> : <Moon size={19} />}
</button>

                    {!isAuthPage && (
                        <>
                            {isAuthenticated ? (
                                <div className="flex items-center gap-4 relative" ref={dropdownRef}>
                                    <div 
                                        className={`cursor-pointer w-7 h-7 rounded-full border border-gray-200 overflow-hidden relative transition-all ${loading ? 'animate-avatar-pulse' : 'hover:opacity-80'}`} 
                                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                                    >
                                        {user?.avatar?.url ? (
                                            <img src={user.avatar.url} alt="User" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600 text-white text-[10px]">👤</div>
                                        )}
                                    </div>

                                    <AnimatePresence>
                                        {isMenuOpen && (
                                            <motion.div 
                                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                transition={{ duration: 0.2, ease: "easeOut" }}
                                                className="absolute right-0 top-10 w-72 bg-white border border-gray-200 rounded-xl shadow-2xl py-4 z-[100] text-sm overflow-hidden origin-top-right"
                                            >
                                                {/* Dropdown User Info Section */}
                                                <div className="px-5 pb-4 flex items-center gap-3">
                                                    <Link 
                                                        to={`/user/${user?.username}`} 
                                                        onClick={() => setIsMenuOpen(false)}
                                                        className="shrink-0 w-14 h-14 rounded-full border border-gray-100 overflow-hidden relative"
                                                    >
                                                        {user?.avatar?.url ? (
                                                            <img src={user.avatar.url} className="w-full h-full object-cover hover:opacity-80 transition-opacity" alt="avatar" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600 text-white text-2xl">👤</div>
                                                        )}
                                                    </Link>
                                                    
                                                    <div className="overflow-hidden">
                                                        <Link 
                                                            to={`/user/${user?.username}`} 
                                                            onClick={() => setIsMenuOpen(false)}
                                                            className="font-bold text-gray-900 truncate hover:text-blue-500 block"
                                                        >
                                                            {user?.username || "Guest User"}
                                                        </Link>
                                                        <Link 
                                                            to="/premium" 
                                                            onClick={() => setIsMenuOpen(false)}
                                                            className="text-[11px] text-orange-500 leading-tight hover:underline block"
                                                        >
                                                            Access all features with our Premium subscription!
                                                        </Link>
                                                    </div>
                                                </div>

                                                <div className="h-[1px] bg-gray-100 mx-4 mb-2" />

                                                <div className="text-gray-700">
                                                    <div 
                                                        onClick={() => {
                                                            navigate('/profile');
                                                            setIsMenuOpen(false); 
                                                        }}
                                                        className="px-5 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-3 text-sm text-gray-700"
                                                    >
                                                        <span>⚙️</span> Settings
                                                    </div>

                                                    <div 
                                                        onClick={() => {
                                                            navigate('/certify/my-certificates');
                                                            setIsMenuOpen(false); 
                                                        }}
                                                        className="px-5 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-3 text-sm text-gray-700"
                                                    >
                                                        <span>🎓</span> My Certificates
                                                    </div>

                                                    <div className="px-3 py-2">
                                                        <div
                                                            onClick={() => setAppearanceOpen(!appearanceOpen)}
                                                            className="hover:bg-gray-50 cursor-pointer flex items-center justify-between px-2 py-2 rounded-md"
                                                        >
                                                            <span className="flex items-center gap-3">
                                                                🎨 Appearance
                                                            </span>
                                                            <span className="text-gray-400 text-xs">
                                                                {appearance} &gt;
                                                            </span>
                                                        </div>

                                                        {appearanceOpen && (
                                                            <div className="ml-8 mt-1 mb-2 space-y-1">
                                                                <div
                                                                    onClick={() => {
                                                                        setAppearance("Default");
                                                                        localStorage.setItem("appearance", "Default");
                                                                        setAppearanceOpen(false);
                                                                    }}
                                                                    className={`px-3 py-2 rounded-md text-sm cursor-pointer ${
                                                                        appearance === "Default"
                                                                            ? "bg-gray-100 text-gray-900 font-medium"
                                                                            : "text-gray-600 hover:bg-gray-50"
                                                                    }`}
                                                                >
                                                                    Default
                                                                </div>

                                                                <div
                                                                    onClick={() => {
                                                                        setAppearance("Light");
                                                                        localStorage.setItem("appearance", "Light");
                                                                        setAppearanceOpen(false);
                                                                    }}
                                                                    className={`px-3 py-2 rounded-md text-sm cursor-pointer ${
                                                                        appearance === "Light"
                                                                            ? "bg-gray-100 text-gray-900 font-medium"
                                                                            : "text-gray-600 hover:bg-gray-50"
                                                                    }`}
                                                                >
                                                                    Light
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Admin & Super Admin Shared Links */}
                                                    {isAdminOrSuperAdmin && (
                                                        <>
                                                            <div className="h-[1px] bg-gray-100 mx-4 my-2" />

                                                            <div 
                                                                onClick={() => {
                                                                    navigate('/admin/bundles');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="px-5 py-2 hover:bg-blue-50 cursor-pointer flex items-center gap-3 text-blue-600 font-semibold transition-colors"
                                                            >
                                                                <span>🛡️</span> Admin Bundle Manager
                                                            </div>

                                                            <div 
                                                                onClick={() => {
                                                                    navigate('/admin/rooms');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="px-5 py-2 hover:bg-blue-50 cursor-pointer flex items-center gap-3 text-blue-600 font-semibold transition-colors"
                                                            >
                                                                <span>🛡️</span> Admin Room Manager
                                                            </div>

                                                            <div 
                                                                onClick={() => {
                                                                    navigate('/admin/shop');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="px-5 py-2 hover:bg-blue-50 cursor-pointer flex items-center gap-3 text-blue-600 font-semibold transition-colors"
                                                            >
                                                                <span>🛡️</span> Admin Shop Manager
                                                            </div>

                                                            <div 
                                                                onClick={() => {
                                                                    navigate('/admin/actions');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="px-5 py-2 hover:bg-blue-50 cursor-pointer flex items-center gap-3 text-blue-600 font-semibold transition-colors"
                                                            >
                                                                <span>🛡️</span> Admin Action Manager
                                                            </div>

                                                            <div 
                                                                onClick={() => {
                                                                    navigate('/admin/achievements');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="px-5 py-2 hover:bg-blue-50 cursor-pointer flex items-center gap-3 text-blue-600 font-semibold transition-colors"
                                                            >
                                                                <span>🛡️</span> Admin Achievement Manager
                                                            </div>

                                                            <div 
                                                                onClick={() => {
                                                                    navigate('/admin/courses');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="px-5 py-2 hover:bg-blue-50 cursor-pointer flex items-center gap-3 text-blue-600 font-semibold transition-colors"
                                                            >
                                                                <span>🛡️</span> Admin Course Manager
                                                            </div>

                                                            <div 
                                                                onClick={() => {
                                                                    navigate('/admin/panel');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="px-5 py-2 hover:bg-blue-50 cursor-pointer flex items-center gap-3 text-blue-600 font-semibold transition-colors"
                                                            >
                                                                <span>🛡️</span> Admin DSA Problem Manager
                                                            </div>

                                                            <div 
                                                                onClick={() => {
                                                                    navigate('/admin/mcqPanel');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="px-5 py-2 hover:bg-blue-50 cursor-pointer flex items-center gap-3 text-blue-600 font-semibold transition-colors"
                                                            >
                                                                <span>🛡️</span> Admin MCQ Problem Manager
                                                            </div>

                                                            <div 
                                                                onClick={() => {
                                                                    navigate('/admin/recommend');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="px-5 py-2 hover:bg-blue-50 cursor-pointer flex items-center gap-3 text-blue-600 font-semibold transition-colors"
                                                            >
                                                                <span>🛡️</span> Admin Recommend Manager
                                                            </div>

                                                            <div 
                                                                onClick={() => {
                                                                    navigate('/admin/help/center');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="px-5 py-2 hover:bg-blue-50 cursor-pointer flex items-center gap-3 text-blue-600 font-semibold transition-colors"
                                                            >
                                                                <span>🛡️</span> Admin Help Center Manager
                                                            </div>

                                                            <div 
                                                                onClick={() => {
                                                                    navigate('/admin/jobpanel');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="px-5 py-2 hover:bg-blue-50 cursor-pointer flex items-center gap-3 text-blue-600 font-semibold transition-colors"
                                                            >
                                                                <span>🛡️</span> Admin Job Manager
                                                            </div>

                                                            <div 
                                                                onClick={() => {
                                                                    navigate('/admin/certify');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="px-5 py-2 hover:bg-blue-50 cursor-pointer flex items-center gap-3 text-blue-600 font-semibold transition-colors"
                                                            >
                                                                <span>🛡️</span> Certify Admin Panel
                                                            </div>
                                                        </>
                                                    )}

                                                    {/* Exclusive Super Admin Links */}
                                                    {isSuperAdmin && (
                                                        <>
                                                            <div className="h-[1px] bg-gray-100 mx-4 my-2" />
                                                            <div 
                                                                onClick={() => {
                                                                    navigate('/admin/super-admin');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="px-5 py-2 hover:bg-purple-50 cursor-pointer flex items-center gap-3 text-purple-600 font-bold transition-colors"
                                                            >
                                                                <span>⚡</span> Super Admin Manager
                                                            </div>
                                                        </>
                                                    )}
                                                    
                                                    <div className="h-[1px] bg-gray-100 mx-4 my-2" />
                                                    
                                                    <div 
                                                        onClick={handleLogout}
                                                        className="px-5 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-3 text-gray-600"
                                                    >
                                                        🚪 Sign Out
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 font-montserrat">
                                    <div className="relative ml-4">
                                        <NavLink
                                            to={`/accounts/signup?redirectTo=${location.pathname}`}
                                            state={{ backgroundLocation: location }}
                                            className={navLinkStyles}
                                        >
                                            <span className={navText}>Register</span>
                                        </NavLink>

                                        {showCard && (
                                            <motion.div
                                                className="absolute top-8 left-1/2 -translate-x-1/2 bg-white shadow-lg rounded-sm text-sm"
                                                animate={{ x: [0, -5, 5, -5, 5, 0] }}
                                                transition={{ duration: 0.4, repeat: Infinity, repeatDelay: 3.6 }}
                                            >
                                                <div className="absolute bg-[#2874F0] -top-1 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45"></div>

                                                <NavLink
                                                    to={`/accounts/signup?redirectTo=${location.pathname}`}
                                                    state={{ backgroundLocation: location }}
                                                    className="block text-center bg-[#2874F0] text-white px-7 py-4 rounded-sm font-medium whitespace-nowrap"
                                                >
                                                    Register
                                                </NavLink>
                                            </motion.div>
                                        )}
                                    </div>
                                    <span className="text-gray-800">or</span>
                                    <NavLink to={`/accounts/login?redirectTo=${location.pathname}`} state={{ backgroundLocation: location }} className={navLinkStyles}>
                                        <span className={navText}>Sign in</span>
                                    </NavLink>
                                </div>
                            )}
                        </>
                    )}
                        
                    <Link
                        to="/premium"
                        className="
                            group relative select-none cursor-pointer p-[1px] inline-block
                            overflow-hidden shadow-sm 
                            rounded-full hover:rounded-none
                            hover:shadow-lg hover:shadow-yellow-500/30
                            transition-all duration-300 ease-out hover:duration-0
                            max-sm:hidden
                        "
                    >
                        <span 
                            className="
                                absolute inset-[-300%] 
                                animate-[spin_4s_linear_infinite] 
                                bg-[conic-gradient(from_0deg,transparent_75%,#fcd34d_90%,#fbbf24_95%,#f59e0b_100%)]
                                group-hover:hidden
                            " 
                        />
                        <span
                            className="
                                relative block px-5 py-1.5 
                                border border-yellow-300/40
                                rounded-full group-hover:rounded-none
                                transition-all duration-300 ease-out hover:duration-0
                                bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500
                                hover:from-yellow-500 hover:via-amber-400 hover:to-yellow-300
                            "
                        >
                            <span
                                className="
                                    inline-flex items-center gap-1
                                    font-noto font-bold tracking-wide
                                    text-yellow-900
                                    transform transition-transform duration-150 ease-out
                                    group-hover:scale-110 group-active:scale-95
                                "
                            >
                                <span className="star-effect">⭐</span>
                                Premium
                            </span>
                            <span
                                className="
                                    absolute left-0 bottom-0 h-[2.5px] w-0 z-10
                                    bg-gradient-to-r from-amber-500 via-orange-600 to-amber-700
                                    transition-all duration-300 ease-out
                                    group-hover:w-full
                                "
                            />
                        </span>
                    </Link>
                </div>
            </nav>

            <AnimatePresence>
                {isMobileNavOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className={`
                            xl:hidden border-t backdrop-blur-md
                            ${isDarkTheme
                                ? "border-white/10 bg-[#0f172a]/95 shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
                                : "border-black/5 bg-white/95 shadow-lg"}
                        `}
                    >
                        <nav className="container mx-auto flex flex-col gap-0.5 px-4 py-3 font-montserrat text-sm">
                            {[
                                ["/explore7", "Explore7"],
                                ["/game", "Battle/Arena"],
                                ["/7problem", "7Problem"],
                                ["/7course", "7Course"],
                                ["/7jobs", "7Jobs"],
                                ["/certify", "7Certify"],
                            ].map(([to, label]) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    onClick={() => setIsMobileNavOpen(false)}
                                    className={`
                                        rounded-lg px-4 py-3 font-normal transition-colors
                                        ${isDarkTheme
                                            ? "text-gray-200 hover:bg-white/10 active:bg-white/15"
                                            : "text-gray-700 hover:bg-gray-100 active:bg-gray-200"}
                                    `}
                                >
                                    {label}
                                </NavLink>
                            ))}
                            <div className="mt-1.5 flex justify-center">
                                <Link
                                    to="/premium"
                                    onClick={() => setIsMobileNavOpen(false)}
                                    className="
                                        group relative select-none cursor-pointer p-[1px] inline-block
                                        overflow-hidden shadow-sm 
                                        rounded-full hover:rounded-none
                                        hover:shadow-lg hover:shadow-yellow-500/30
                                        transition-all duration-300 ease-out hover:duration-0
                                    "
                                >
                                    <span
                                        className="
                                            absolute inset-[-300%]
                                            animate-[spin_4s_linear_infinite]
                                            bg-[conic-gradient(from_0deg,transparent_75%,#fcd34d_90%,#fbbf24_95%,#f59e0b_100%)]
                                            group-hover:hidden
                                        "
                                    />
                                    <span
                                        className="
                                            relative block px-5 py-1.5
                                            border border-yellow-300/40
                                            rounded-full group-hover:rounded-none
                                            transition-all duration-300 ease-out hover:duration-0
                                            bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500
                                            hover:from-yellow-500 hover:via-amber-400 hover:to-yellow-300
                                        "
                                    >
                                        <span
                                            className="
                                                inline-flex items-center gap-1
                                                font-noto font-bold tracking-wide
                                                text-yellow-900
                                                transform transition-transform duration-150 ease-out
                                                group-hover:scale-110 group-active:scale-95
                                            "
                                        >
                                            <span className="star-effect">⭐</span>
                                            Premium
                                        </span>
                                        <span
                                            className="
                                                absolute left-0 bottom-0 h-[2.5px] w-0 z-10
                                                bg-gradient-to-r from-amber-500 via-orange-600 to-amber-700
                                                transition-all duration-300 ease-out
                                                group-hover:w-full
                                            "
                                        />
                                    </span>
                                </Link>
                            </div>
                        </nav>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}

export default Header;