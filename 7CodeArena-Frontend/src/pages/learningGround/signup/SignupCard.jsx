import { useState } from "react";
import { Eye, EyeClosed, Pencil, Check, X } from "lucide-react";

import { Turnstile } from "@marsidev/react-turnstile";

import SignupSocialLogin from "./SignupSocialLogin";

import {
  indianStates,
  TURNSTILE_SITE_KEY,
} from "./signupConstants";

import { NavLink } from "react-router";

const SignupCard = ({
  isModal,
  form,
}) => {
  const {
    register,
    handleSubmit,
    onSubmit,

    errors,
    isSubmitted,

    username,
    password,
    confirmPassword,
    emailId,

    strength,

    loading,

    isUsernameValid,
    isEmailValid,
    isPasswordValid,
    isConfirmPasswordValid,

    passwordBreached,
    passwordBreachStatus,

    showPassword,
    setShowPassword,

    showConfirmPassword,
    setShowConfirmPassword,

    isTurnstileVerified,
    setIsTurnstileVerified,

    showTurnstileShimmer,
    turnstileRef,

    location,

    handleSocialLoginDevelopment,
    handleGoogleLogin,
    handleGithubLogin,
    handleInstagramLogin,
    handleSnapchatLogin,
    handleFacebookLogin,
    handleDiscordLogin,

    setValue,
    watch,
  } = form;

  // Avatar Modal and Selection State
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("boys"); // 'boys' or 'girls'
  const [selectedCategory, setSelectedCategory] = useState(null); // null initially, then 'boy' or 'girl'

  const boysAvatars = Array.from({ length: 7 }, (_, i) => `/avatars/boy-0${i + 1}.png`);
  const girlsAvatars = Array.from({ length: 7 }, (_, i) => `/avatars/girl-0${i + 1}.png`);

  const selectedAvatar = watch("avatar");

  const handleCategoryClick = (category) => {
    // If clicking an already selected category, open the modal to change avatar
    if (selectedCategory === category) {
      setActiveTab(category === "boy" ? "boys" : "girls");
      setIsAvatarModalOpen(true);
      return;
    }

    // Otherwise, select the category and set default avatar
    setSelectedCategory(category);
    setActiveTab(category === "boy" ? "boys" : "girls");
    const defaultPath = category === "boy" ? boysAvatars[0] : girlsAvatars[0];
    setValue("avatar", defaultPath, { shouldValidate: true });
  };

  const handleAvatarSelect = (path, category) => {
    setSelectedCategory(category);
    setValue("avatar", path, { shouldValidate: true });
    setIsAvatarModalOpen(false);
  };

  return (
    <div
      className={`
        card
        w-full
        max-w-sm
        relative
        transition-all
        duration-700
        ease-in-out

        ${isModal
          ? "shadow-none"
          : "shadow-xl dark:shadow-2xl dark:shadow-black/60"}

        /* Light Mode Gradient */
        bg-gradient-to-r
        from-[#e0f7fa]
        via-[#ffffff]
        to-[#fce4ec]

        hover:from-[#fce4ec]
        hover:via-[#ffffff]
        hover:to-[#e0f7fa]

        /* Dark Mode Gradient & Background */
        dark:bg-gradient-to-r
        dark:from-[#0d131f]
        dark:via-[#151c28]
        dark:to-[#1a2130]

        dark:hover:from-[#1a2130]
        dark:hover:via-[#151c28]
        dark:hover:to-[#0d131f]

        border
        border-black/5
        dark:border-white/10
      `}
    >
      <div className="card-body items-center text-center px-8 py-4">

        {/* --- DUAL PREVIEW CIRCLES WITH PENCIL HALF IN/OUT --- */}
        <div className="w-full flex flex-col items-center mb-1">
          <div className="flex items-center justify-center gap-8">
            
            {/* Left Circle: Boy */}
            <div
              onClick={() => handleCategoryClick("boy")}
              className={`relative w-20 h-20 rounded-full border-2 border-[#455a64] dark:border-teal-400 cursor-pointer transition-all duration-300 bg-white dark:bg-gray-800 flex items-center justify-center shrink-0 ${
                selectedCategory === "boy"
                  ? "opacity-100 ring-4 ring-yellow-400 dark:ring-yellow-500 ring-offset-2 dark:ring-offset-gray-900 shadow-[0_0_15px_rgba(234,179,8,0.8)] scale-105"
                  : selectedCategory === "girl"
                  ? "opacity-40"
                  : "opacity-100"
              }`}
            >
              <img
                src={selectedCategory === "boy" && selectedAvatar ? selectedAvatar : boysAvatars[0]}
                alt="Boy Avatar"
                className="w-full h-full rounded-full object-cover aspect-square select-none"
              />
              {selectedCategory === "boy" && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveTab("boys");
                    setIsAvatarModalOpen(true);
                  }}
                  className="absolute -top-1 -right-1 bg-[#455a64] dark:bg-teal-600 hover:bg-[#1c313a] dark:hover:bg-teal-700 text-white p-1.5 rounded-full shadow-md transition-transform hover:scale-110 z-10 cursor-pointer"
                  title="Change Boy Avatar"
                >
                  <Pencil size={12} />
                </button>
              )}
            </div>

            {/* Right Circle: Girl */}
            <div
              onClick={() => handleCategoryClick("girl")}
              className={`relative w-20 h-20 rounded-full border-2 border-[#455a64] dark:border-teal-400 cursor-pointer transition-all duration-300 bg-white dark:bg-gray-800 flex items-center justify-center shrink-0 ${
                selectedCategory === "girl"
                  ? "opacity-100 ring-4 ring-yellow-400 dark:ring-yellow-500 ring-offset-2 dark:ring-offset-gray-900 shadow-[0_0_15px_rgba(234,179,8,0.8)] scale-105"
                  : selectedCategory === "boy"
                  ? "opacity-40"
                  : "opacity-100"
              }`}
            >
              <img
                src={selectedCategory === "girl" && selectedAvatar ? selectedAvatar : girlsAvatars[0]}
                alt="Girl Avatar"
                className="w-full h-full rounded-full object-cover aspect-square select-none"
              />
              {selectedCategory === "girl" && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveTab("girls");
                    setIsAvatarModalOpen(true);
                  }}
                  className="absolute -top-1 -right-1 bg-[#455a64] dark:bg-teal-600 hover:bg-[#1c313a] dark:hover:bg-teal-700 text-white p-1.5 rounded-full shadow-md transition-transform hover:scale-110 z-10 cursor-pointer"
                  title="Change Girl Avatar"
                >
                  <Pencil size={12} />
                </button>
              )}
            </div>

          </div>

          {/* Avatar Error Message */}
          <div className="w-full text-center mt-2 min-h-[24px]">
          {errors.avatar && (
            <span className="block text-red-500 font-semibold text-sm">
              {errors.avatar.message}
            </span>
          )}
        </div>
        </div>

        {/* Form */}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full font-josefin-title"
        >

          <input type="hidden" {...register("avatar")} />

          {/* USERNAME */}

          <div className="text-gray-800 dark:text-gray-200 form-control relative w-full">

            <div className="relative w-full">
            <input
              type="text"
              placeholder=" "
              className={`
                input
                input-bordered
                w-full
                peer
                dark:bg-gray-900/60
                dark:text-white
                dark:border-gray-700
                ${errors.username
                  ? "input-error"
                  : ""}
                shadow-none
                transition-[border-color,font-size]
                duration-300
                ease-out
                hover:border-black
                dark:hover:border-gray-400
                hover:text-[1.05rem]
                focus:text-[1.05rem]
                focus:ring
                focus:ring-yellow-500
                focus-ring-offset-1
                focus:outline-none
              `}
              {...register("username")}
            />
              <span
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  left-4
                  top-1/2
                  -translate-y-1/2
                  text-sm
                  text-gray-400
                  dark:text-gray-400
                  transition-opacity
                  duration-200
                  peer-focus:opacity-0
                  peer-[:not(:placeholder-shown)]:opacity-0
                "
              >
                Username
                <span className="text-red-500">
                  *
                </span>
              </span>
            </div>

            {isUsernameValid && (
              <span className="
                absolute
                right-3
                top-1/2
                -translate-y-1/2
                text-green-600
                dark:text-green-400
                z-10
              ">
                ✓
              </span>
            )}

            <div className="w-full text-left mt-2">
              {isSubmitted &&
                errors.username && (
                  <span className="block text-error text-sm">
                    {errors.username.message}
                  </span>
                )}
            </div>
          </div>

          {/* PASSWORD */}

          <div className="text-gray-800 dark:text-gray-200 form-control relative w-full mt-3">

            <div className="relative w-full">

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                placeholder=" "
                className={`
                  input
                  input-bordered
                  w-full
                  pr-10
                  peer
                  dark:bg-gray-900/60
                  dark:text-white
                  dark:border-gray-700
                  ${errors.password
                    ? "input-error"
                    : ""}
                  shadow-none
                  transition-[border-color,font-size]
                  duration-300
                  ease-out
                  hover:border-black
                  dark:hover:border-gray-400
                  hover:text-[1.05rem]
                  focus:text-[1.05rem]
                  focus:ring
                  focus:ring-yellow-500
                  focus-ring-offset-1
                  focus:outline-none
                `}
                {...register("password")}
              />

              <span
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  left-4
                  right-10
                  top-1/2
                  -translate-y-1/2
                  truncate
                  text-left
                  text-sm
                  text-gray-400
                  dark:text-gray-400
                  transition-opacity
                  duration-200
                  peer-focus:opacity-0
                  peer-[:not(:placeholder-shown)]:opacity-0
                "
              >
                Password
                <span className="text-red-500">
                  *
                </span>
              </span>

              <button
                type="button"
                onClick={() =>
                  setShowPassword(
                    (prev) => !prev
                  )
                }
                className="
                  absolute
                  z-10
                  top-1/2
                  right-2
                  -translate-y-1/2
                  flex
                  items-center
                  text-gray-400
                  hover:text-[#455a64]
                  dark:hover:text-gray-200
                  transition-colors
                  duration-200
                  cursor-pointer
                "
              >
                {showPassword ? (
                  <Eye size={15} />
                ) : (
                  <EyeClosed size={15} />
                )}
              </button>

              {isPasswordValid && (
                <span className="
                  absolute
                  right-10
                  top-1/2
                  -translate-y-1/2
                  text-green-600
                  dark:text-green-400
                  z-10
                ">
                  ✓
                </span>
              )}

            </div>

            {/* Strength */}

            <div className="mt-2 min-h-[20px]">

              <div className="flex gap-1">
                {[1, 2, 3, 4].map(
                  (level) => (
                    <div
                      key={level}
                      className={`
                        h-1
                        w-full
                        rounded
                        transition-all
                        ${
                          strength >= level
                            ? level === 1
                              ? "bg-red-500"
                              : level === 2
                              ? "bg-yellow-500"
                              : level === 3
                              ? "bg-green-400"
                              : "bg-green-700"
                            : "bg-gray-300 dark:bg-gray-700"
                        }
                      `}
                    />
                  )
                )}
              </div>

              <p className="text-xs mt-1 text-gray-500 dark:text-gray-400 min-h-[1em]">
                {strength === 1 &&
                  "Weak Password"}

                {strength === 2 &&
                  "Fair Password"}

                {strength === 3 &&
                  "Good Password"}

                {strength === 4 &&
                  "Strong Password"}
              </p>
            </div>

            {/* Breach */}

            <div>
              {passwordBreachStatus ===
                "checking" && (
                <p className="text-xs text-gray-400">
                  Checking password safety…
                </p>
              )}

              {passwordBreachStatus ===
                "idle" &&
                passwordBreached && (
                  <p className="text-xs text-orange-500 dark:text-orange-400">
                    ⚠️ This password appeared
                    in known data breaches
                  </p>
                )}
            </div>

            {/* Password error */}

            <div className="w-full text-left">
              {isSubmitted &&
                errors.password && (
                  <span className="block text-error text-sm">
                    {errors.password.message}
                  </span>
                )}
            </div>

          </div>

          {/* CONFIRM PASSWORD */}

          <div className="text-gray-800 dark:text-gray-200 form-control relative w-full mt-2">

            <div className="relative w-full">

              <input
                type={
                  showConfirmPassword
                    ? "text"
                    : "password"
                }
                placeholder=" "
                className={`
                  input
                  input-bordered
                  w-full
                  peer
                  dark:bg-gray-900/60
                  dark:text-white
                  dark:border-gray-700
                  ${errors.confirmPassword
                    ? "input-error"
                    : ""}
                  shadow-none
                  transition-[border-color,font-size]
                  duration-300
                  ease-out
                  hover:border-black
                  dark:hover:border-gray-400
                  hover:text-[1.05rem]
                  focus:text-[1.05rem]
                  focus:ring
                  focus:ring-yellow-500
                  focus-ring-offset-1
                  focus:outline-none
                `}
                {...register(
                  "confirmPassword"
                )}
              />

              <span
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  left-4
                  right-10
                  top-1/2
                  -translate-y-1/2
                  truncate
                  text-left
                  text-sm
                  text-gray-400
                  dark:text-gray-400
                  transition-opacity
                  duration-200
                  peer-focus:opacity-0
                  peer-[:not(:placeholder-shown)]:opacity-0
                "
              >
                Confirm Password
                <span className="text-red-500">
                  *
                </span>
              </span>

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(
                    (prev) => !prev
                  )
                }
                className="
                  absolute
                  z-10
                  top-1/2
                  -translate-y-1/2
                  right-0
                  flex
                  items-center
                  pr-3
                  text-gray-400
                  hover:text-[#455a64]
                  dark:hover:text-gray-200
                  transition-colors
                  duration-200
                  cursor-pointer
                "
              >
                {showConfirmPassword ? (
                  <Eye size={15} />
                ) : (
                  <EyeClosed size={15} />
                )}
              </button>

              {isConfirmPasswordValid && (
                <span className="
                  absolute
                  right-10
                  top-1/2
                  -translate-y-1/2
                  text-green-600
                  dark:text-green-400
                  z-10
                ">
                  ✓
                </span>
              )}

            </div>

            <div className="w-full text-left mt-2">
              {isSubmitted &&
                errors.confirmPassword && (
                  <span className="block text-error text-sm">
                    {
                      errors.confirmPassword
                        .message
                    }
                  </span>
                )}
            </div>

          </div>

          {/* EMAIL */}

          <div className="text-gray-800 dark:text-gray-200 form-control relative w-full mt-3">

            <div className="relative w-full">
            <input
              type="email"
              placeholder=" "
              className={`
                input
                input-bordered
                w-full
                peer
                dark:bg-gray-900/60
                dark:text-white
                dark:border-gray-700
                ${errors.emailId
                  ? "input-error"
                  : ""}
                shadow-none
                transition-[border-color,font-size]
                duration-300
                ease-out
                hover:border-black
                dark:hover:border-gray-400
                hover:text-[1.05rem]
                focus:text-[1.05rem]
                focus:ring
                focus:ring-yellow-500
                focus-ring-offset-1
                focus:outline-none
              `}
              {...register("emailId")}
            />
              <span
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  left-4
                  top-1/2
                  -translate-y-1/2
                  text-sm
                  text-gray-400
                  dark:text-gray-400
                  transition-opacity
                  duration-200
                  peer-focus:opacity-0
                  peer-[:not(:placeholder-shown)]:opacity-0
                "
              >
                E-mail address
                <span className="text-red-500">
                  *
                </span>
              </span>
            </div>

            {isEmailValid && (
              <span className="
                absolute
                right-3
                top-1/2
                -translate-y-1/2
                text-green-600
                dark:text-green-400
                z-10
              ">
                ✓
              </span>
            )}

            <div className="w-full text-left mt-2">
              {isSubmitted &&
                errors.emailId && (
                  <span className="block text-error text-sm">
                    {errors.emailId.message}
                  </span>
                )}
            </div>

          </div>

          {/* STATE */}
          <div className="text-gray-800 dark:text-gray-200 form-control relative w-full mt-3">

            <div className="relative w-full">
              <select
                className={`
                  select
                  select-bordered
                  w-full
                  peer
                  dark:bg-gray-900/60
                  dark:text-gray-200
                  dark:border-gray-700
                  ${errors.state ? "select-error" : ""}
                  shadow-none
                  transition-[border-color,font-size]
                  duration-300
                  ease-out
                  hover:border-black
                  dark:hover:border-gray-400
                  focus:ring
                  focus:ring-yellow-500
                  focus-ring-offset-1
                  focus:outline-none
                `}
                {...register("state")}
                defaultValue=""
              >
                {/* Isko hidden aur khali rakha gaya hai taaki custom span placeholder ki tarah dikhe */}
                <option value="" disabled className="hidden"></option>

                {indianStates.map((stateName) => (
                  <option
                    key={stateName}
                    value={stateName}
                    className="dark:bg-gray-900 dark:text-gray-200"
                  >
                    {stateName}
                  </option>
                ))}
              </select>

              {/* Custom Placeholder with Red Asterisk */}
              <span
                aria-hidden="true"
                className={`
                  pointer-events-none
                  absolute
                  left-4
                  top-1/2
                  -translate-y-1/2
                  text-sm
                  text-gray-400
                  dark:text-gray-400
                  transition-opacity
                  duration-200
                  ${watch("state") ? "opacity-0" : "opacity-100"}
                `}
              >
                Select your state in India
                <span className="text-red-500">*</span>
              </span>
            </div>

            <div className="w-full text-left mt-2">
              {isSubmitted && errors.state && (
                <span className="block text-error text-sm">
                  {errors.state.message}
                </span>
              )}
            </div>

          </div>

          {/* TURNSTILE */}

          <div className="mt-3 flex flex-col items-center">

            <div className="turnstile-container relative w-[300px] h-[65px]">

              <div
                className={`
                  absolute
                  inset-0
                  rounded-md
                  animate-shimmer
                  z-10
                  transition-opacity
                  duration-300
                  pointer-events-none
                  ${
                    showTurnstileShimmer
                      ? "opacity-100"
                      : "opacity-0"
                  }
                `}
              />

              <Turnstile
                ref={turnstileRef}
                siteKey={
                  TURNSTILE_SITE_KEY
                }
                onSuccess={(token) => {
                  form.setValue(
                    "turnstileToken",
                    token,
                    {
                      shouldValidate:
                        true,
                    }
                  );

                  setIsTurnstileVerified(
                    true
                  );
                }}
                onExpire={() => {
                  form.setValue(
                    "turnstileToken",
                    "",
                    {
                      shouldValidate:
                        true,
                    }
                  );

                  setIsTurnstileVerified(
                    false
                  );
                }}
              />

            </div>

            <div className="w-full text-left mt-2">
              {isSubmitted &&
                errors.turnstileToken && (
                  <span className="block text-error text-sm">
                    {
                      errors.turnstileToken
                        .message
                    }
                  </span>
                )}
            </div>

          </div>

          {/* SUBMIT */}

          <div className="form-control w-full mt-3 flex">

            <div
              className={`
                w-full
                ${
                  loading ||
                  !isTurnstileVerified
                    ? "cursor-not-allowed"
                    : "cursor-pointer"
                }
              `}
            >
              <button
                type="submit"
                disabled={
                  loading ||
                  !isTurnstileVerified
                }
                className={`
                  btn
                  w-full
                  border-none
                  text-white
                  bg-gradient-to-r
                  from-[#455a64]
                  to-[#1c313a]
                  dark:from-teal-600
                  dark:to-teal-800
                  transition-all
                  duration-300
                  opacity-100
                  disabled:opacity-60
                  ${
                    loading
                      ? "loading"
                      : ""
                  }
                  group
                  cursor-pointer
                `}
              >
                {!loading && (
                  <span
                    className="
                      inline-block
                      transform
                      transition-transform
                      duration-300
                      ease-out
                      group-hover:scale-120
                      group-active:scale-95
                      font-noto
                    "
                  >
                    Sign Up
                  </span>
                )}

                {loading &&
                  "Signing Up..."}
              </button>
            </div>

          </div>

        </form>

        {/* LOGIN */}

        <div className="
          text-gray-800
          dark:text-gray-300
          mt-3
          text-sm
          font-semibold
        ">
          <span>
            Have an account?{" "}

            <NavLink
              to={`/accounts/login${location.search}`}
              state={
              isModal
                ? {
                    backgroundLocation:
                      location.state
                        ?.backgroundLocation ||
                      location,
                  }
                : undefined
            }
              className="
                inline-block
                cursor-pointer
                font-bold
                text-[#455a64]
                dark:text-teal-400
                transform
                transition-all
                duration-300
                ease-out
                hover:scale-110
                relative
                after:absolute
                after:left-0
                after:-bottom-1
                after:h-[2px]
                after:w-0
                after:bg-[#00b8a3]
                after:transition-all
                after:duration-300
                hover:after:w-full
              "
            >
              Sign In
            </NavLink>
          </span>
        </div>

        {/* Follow us On */}

        <div className="
          text-gray-800
          dark:text-gray-300
          mt-3
          text-sm
          font-semibold
        ">
          <p>
            or you can sign in with
          </p>
        </div>

        <SignupSocialLogin
          onDevelopment={
            handleSocialLoginDevelopment
          }
          onGoogle={handleGoogleLogin}
          onGithub={handleGithubLogin}
          onInstagram={handleInstagramLogin}
          onSnapchat={handleSnapchatLogin}
          onFacebook={handleFacebookLogin}
          onDiscord={handleDiscordLogin}
        />

      </div>

      {/* --- AVATAR SELECTION MODAL --- */}
      {isAvatarModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          
          {/* Modal Container: Permanently Dark */}
          <div className="relative bg-[#151c28] text-white border border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-2xl flex flex-col max-h-[80vh]">
            
            {/* 🚀 Explicit Close Button */}
            <button
              type="button"
              onClick={() => setIsAvatarModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white bg-gray-800/80 hover:bg-gray-700 p-1.5 rounded-full transition-colors cursor-pointer"
              title="Close"
            >
              <X size={16} />
            </button>

            <h3 className="text-lg font-bold text-gray-100 mb-1 pr-6">Choose Your Avatar</h3>
            <p className="text-xs text-gray-400 mb-4">Select a default profile picture for your account.</p>

            <div className="flex border-b border-gray-700 mb-4">
              <button
                type="button"
                onClick={() => setActiveTab("boys")}
                className={`flex-1 pb-2 text-sm font-bold transition-colors cursor-pointer ${
                  activeTab === "boys" 
                    ? "border-b-2 border-teal-400 text-teal-400" 
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                Boys (7)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("girls")}
                className={`flex-1 pb-2 text-sm font-bold transition-colors cursor-pointer ${
                  activeTab === "girls" 
                    ? "border-b-2 border-teal-400 text-teal-400" 
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                Girls (7)
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 overflow-y-auto p-1 flex-1">
              {(activeTab === "boys" ? boysAvatars : girlsAvatars).map((path) => (
                <div
                  key={path}
                  onClick={() => handleAvatarSelect(path, activeTab === "boys" ? "boy" : "girl")}
                  className={`relative rounded-full p-1 cursor-pointer border-2 transition-transform hover:scale-105 ${
                    selectedAvatar === path 
                      ? "border-teal-400 bg-teal-900/50 ring-2 ring-teal-400" 
                      : "border-gray-700 bg-gray-800 hover:bg-gray-700"
                  }`}
                >
                  <img src={path} alt="avatar option" className="w-full h-full rounded-full object-cover aspect-square" />
                  {selectedAvatar === path && (
                    <div className="absolute inset-0 bg-teal-400/20 rounded-full flex items-center justify-center">
                      <Check size={18} className="text-teal-400 bg-gray-900 rounded-full p-0.5 shadow" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-gray-700 flex justify-end">
              <button
                type="button"
                onClick={() => setIsAvatarModalOpen(false)}
                className="btn btn-sm bg-gray-800 hover:bg-gray-700 text-gray-200 border-none px-4 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SignupCard;