// src/pages/learningGround/login/LoginCard.jsx

import {
  Eye,
  EyeClosed,
} from "lucide-react";

import {
  Turnstile,
} from "@marsidev/react-turnstile";

import {
  NavLink,
} from "react-router";

import Typewriter from "../../../components/learningGround/Typewriter";

import LoginSocialLogin from "./LoginSocialLogin";

import {
  CODEARENA_LOGO,
  TURNSTILE_SITE_KEY,
} from "./loginConstants";

const LoginCard = ({
  isModal,
  form,
}) => {
  const {
    register,
    handleSubmit,
    onSubmit,

    errors,
    isSubmitted,

    userNameOrEmail,
    password,

    loading,

    showPassword,
    togglePasswordVisibility,

    isTurnstileVerified,
    setIsTurnstileVerified,

    isHovered,
    setIsHovered,

    showShimmer,

    turnstileRef,

    location,

    handleSocialLoginDevelopment,
    handleGoogleLogin,
    handleGithubLogin,
    handleInstagramLogin,
    handleSnapchatLogin,
    handleFacebookLogin,
    handleDiscordLogin,
  } = form;

  return (
    <div
      className={`
        login-card
        card
        w-full
        max-w-sm
        bg-base-100
        relative
        transition-all
        duration-700
        ease-in-out

        ${
          isModal
            ? "shadow-none"
            : "shadow-xl"
        }
      `}
      style={{
        background: isHovered
          ? "linear-gradient(90deg, #fce4ec 0%, #ffffff 50%, #e0f7fa 100%)"
          : "linear-gradient(90deg, #e0f7fa 0%, #ffffff 50%, #fce4ec 100%)",

        border:
          "1px solid rgba(0,0,0,0.05)",
      }}
      onMouseEnter={() =>
        setIsHovered(true)
      }
      onMouseLeave={() =>
        setIsHovered(false)
      }
    >
      <div className="
        card-body
        items-center
        text-center
        px-8
        py-4
      ">

        {/* -------------------------------- */}
        {/* LOGO */}
        {/* -------------------------------- */}

        <div className="
          group
          flex
          items-center
          gap-2
          cursor-pointer
          transition-transform
          duration-300
          ease-out
          hover:scale-105
          active:scale-95
        ">
          <img
            src={CODEARENA_LOGO}
            alt="7CodeArena"
            className="
              h-20
              w-20
              select-none
              transition-transform
              duration-300
              ease-out
              hover:scale-125
            "
          />
        </div>

        {/* -------------------------------- */}
        {/* TITLE */}
        {/* -------------------------------- */}

        <h2 className="
          card-title
          text-2xl
          select-none
          transition-transform
          duration-300
          ease-out
          hover:scale-125
          font-josefin-title
        ">
          <Typewriter
            text="7CodeArena"
          />
        </h2>

        {/* -------------------------------- */}
        {/* FORM */}
        {/* -------------------------------- */}

        <form
          onSubmit={handleSubmit(
            onSubmit
          )}
          className="
            w-full
            font-josefin-title
          "
        >

          {/* USERNAME / EMAIL */}

          <div className="
            text-gray-800
            form-control
            w-full
            mt-3
          ">
            <div className="relative w-full">
            <input
              type="text"
              placeholder=" "
              className={`
                input
                input-bordered
                w-full
                peer

                ${
                  errors.userNameOrEmail
                    ? "input-error"
                    : ""
                }

                shadow-none

                transition-[border-color,font-size]
                duration-300
                ease-out

                hover:border-black
                hover:text-[1.05rem]

                focus:text-[1.05rem]

                focus:ring
                focus:ring-yellow-500

                focus-ring-offset-1

                focus:outline-none
              `}
              {...register(
                "userNameOrEmail"
              )}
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
                  transition-opacity
                  duration-200
                  peer-focus:opacity-0
                  peer-[:not(:placeholder-shown)]:opacity-0
                "
              >
                Username or E-mail
                <span className="text-red-500">
                  *
                </span>
              </span>
            </div>

            <div className="
              w-full
              text-left
              mt-2
            ">
              {isSubmitted &&
                errors.userNameOrEmail && (
                  <span className="
                    block
                    text-error
                    text-sm
                  ">
                    {
                      errors
                        .userNameOrEmail
                        .message
                    }
                  </span>
                )}
            </div>
          </div>

          {/* PASSWORD */}

          <div className="
            text-gray-800
            form-control
            relative
            w-full
            mt-3
          ">

            <div             className="
              relative
              w-full
            ">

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

                  ${
                    errors.password
                      ? "input-error"
                      : ""
                  }

                  shadow-none

                  transition-[border-color,font-size]
                  duration-300
                  ease-out

                  hover:border-black
                  hover:text-[1.05rem]

                  focus:text-[1.05rem]

                  focus:ring
                  focus:ring-yellow-500

                  focus-ring-offset-1

                  focus:outline-none
                `}
                {...register(
                  "password"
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
                onClick={
                  togglePasswordVisibility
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
                  transition-colors
                  duration-200
                "
              >
                {showPassword ? (
                  <Eye size={15} />
                ) : (
                  <EyeClosed size={15} />
                )}
              </button>

            </div>

            {/* PASSWORD ERROR */}

            <div className="
              w-full
              text-left
              mt-2
            ">
              {errors.password && (
                <span className="
                  block
                  text-error
                  text-sm
                ">
                  {
                    errors.password
                      .message
                  }
                </span>
              )}
            </div>

          </div>

          {/* TURNSTILE */}

          <div className="
            mt-3
            flex
            flex-col
            items-center
            relative
            turnstile-container
            w-[300px]
            h-[65px]
            mx-auto
          ">

            {/* SHIMMER */}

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
                  showShimmer
                    ? "opacity-100"
                    : "opacity-0 pointer-events-none"
                }
              `}
            />

            <Turnstile
              ref={turnstileRef}
              siteKey={
                TURNSTILE_SITE_KEY
              }
              onVerify={() => {
                // Keep shimmer behavior unchanged.
              }}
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
              onError={() => {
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

          {/* TURNSTILE ERROR */}

          <div className="
            w-full
            text-left
            mt-2
          ">
            {isSubmitted &&
              errors.turnstileToken && (
                <span className="
                  block
                  text-error
                  text-sm
                ">
                  {
                    errors.turnstileToken
                      .message
                  }
                </span>
              )}
          </div>

          {/* REMEMBER ME */}

          <div className="form-control mt-1">

            <label className="
              label
              cursor-pointer
              justify-start
              gap-2.5
              py-1.5
              min-h-11
              w-fit
            ">

              <input
                type="checkbox"
                className="
                  remember-checkbox
                  checkbox
                  checkbox-sm
                  border-gray-400
                  shrink-0
                "
                {...register(
                  "rememberMe"
                )}
              />

              <span className="
                label-text
                text-gray-800
                text-sm
                leading-none
              ">
                Remember me
              </span>

            </label>

          </div>

          {/* SUBMIT */}

          <div className="
            form-control
            w-full
            mt-2
            flex
          ">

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
                `}
              >

                {!loading && (
                  <span className="
                    inline-block
                    transform
                    transition-transform
                    duration-300
                    ease-out
                    group-hover:scale-120
                    group-active:scale-95
                    font-noto
                  ">
                    Sign In
                  </span>
                )}

                {loading &&
                  "Signing In..."}

              </button>

            </div>

          </div>

        </form>

        {/* -------------------------------- */}
        {/* FORGOT / SIGNUP */}
        {/* -------------------------------- */}

        <div className="
          w-full
          text-gray-800
          mt-3
          text-sm
          flex
          justify-between
          items-center
        ">

          <NavLink
            to="/accounts/password/forgot"
            className="
              inline-block
              cursor-pointer
              font-bold
              text-[#455a64]
              transform
              transition-all
              duration-300
              ease-out
              hover:scale-110
              hover:text-[#455a64]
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
            Forgot Password
          </NavLink>

          <NavLink
            to={`/accounts/signup${location.search}`}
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
              transform
              transition-all
              duration-300
              ease-out
              hover:scale-110
              hover:text-[#455a64]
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
            Sign Up
          </NavLink>

        </div>

        {/* -------------------------------- */}
        {/* Follow us On TITLE */}
        {/* -------------------------------- */}

        <div className="
          text-gray-800
          mt-3
          text-sm
          font-semibold
        ">
          <p>
            or you can sign in with
          </p>
        </div>

        {/* -------------------------------- */}
        {/* Follow us On BUTTONS */}
        {/* -------------------------------- */}

        <LoginSocialLogin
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
    </div>
  );
};

export default LoginCard;