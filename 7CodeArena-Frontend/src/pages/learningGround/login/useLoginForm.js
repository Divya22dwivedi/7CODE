// src/pages/learningGround/login/useLoginForm.js

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router";

import {
  useForm,
} from "react-hook-form";

import {
  zodResolver,
} from "@hookform/resolvers/zod";

import toast from "react-hot-toast";

import {
  loginUser,
  getGoogleAuthUrl,
  getDiscordAuthUrl,
  getInstagramAuthUrl,
  getSnapchatAuthUrl,
  getFacebookAuthUrl,
  getGithubAuthUrl,
} from "../../../authSlice";

import {
  loginSchema,
  EMAIL_REGEX,
  USERNAME_REGEX,
  PASSWORD_REGEX,
} from "./loginSchema";

export const useLoginForm = () => {
  const dispatch = useDispatch();

  const navigate = useNavigate();

  const location = useLocation();

  const [searchParams] =
    useSearchParams();

  const redirectPath =
    searchParams.get("redirectTo") ||
    "/explore7";

  // ---------------------------------------------
  // UI STATE
  // ---------------------------------------------

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  const [
    isTurnstileVerified,
    setIsTurnstileVerified,
  ] = useState(false);

  const [
    isHovered,
    setIsHovered,
  ] = useState(false);

  const [
    isLoaded,
    setIsLoaded,
  ] = useState(false);

  const [
    showShimmer,
    setShowShimmer,
  ] = useState(true);

  const turnstileRef =
    useRef(null);

  // ---------------------------------------------
  // REDUX
  // ---------------------------------------------

  const {
    isAuthenticated,
    loading,
    error,
  } = useSelector(
    (state) => state.auth
  );

  // ---------------------------------------------
  // FORM
  // ---------------------------------------------

  const {
    register,
    watch,
    setError,
    clearErrors,
    handleSubmit,
    setValue,

    formState: {
      errors,
      isSubmitted,
    },
  } = useForm({
    resolver:
      zodResolver(loginSchema),

    defaultValues: {
      userNameOrEmail:
        localStorage.getItem(
          "rememberedUser"
        ) || "",

      rememberMe:
        !!localStorage.getItem(
          "rememberedUser"
        ),

      turnstileToken: "",
    },

    mode: "onSubmit",

    reValidateMode: "onSubmit",
  });

  const userNameOrEmail =
    watch(
      "userNameOrEmail",
      ""
    );

  const password =
    watch("password", "");

  // ---------------------------------------------
  // TURNSTILE SHIMMER
  // ---------------------------------------------

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowShimmer(false);
    }, 1500);

    return () =>
      clearTimeout(timer);
  }, []);

  // ---------------------------------------------
  // TURNSTILE LOAD
  // ---------------------------------------------

  const handleTurnstileLoad =
    () => {
      setTimeout(() => {
        setIsLoaded(true);
      }, 1500);
    };

  // ---------------------------------------------
  // USERNAME / EMAIL VALIDATION CLEANUP
  // ---------------------------------------------

  useEffect(() => {
    const isEmail =
      EMAIL_REGEX.test(
        userNameOrEmail
      );

    const isUsername =
      USERNAME_REGEX.test(
        userNameOrEmail
      );

    if (!isSubmitted) {
      return;
    }

    // Required
    if (
      errors.userNameOrEmail
        ?.message ===
        "Username or Email address is required" &&
      userNameOrEmail.length > 0
    ) {
      clearErrors(
        "userNameOrEmail"
      );
    }

    // Min length
    if (
      errors.userNameOrEmail
        ?.message ===
        "Username or Email address must be at least 6 characters" &&
      userNameOrEmail.length >= 6
    ) {
      clearErrors(
        "userNameOrEmail"
      );
    }

    // Valid username/email
    if (
      errors.userNameOrEmail
        ?.message ===
        "Must be a valid email address or a username" &&
      (isUsername || isEmail)
    ) {
      clearErrors(
        "userNameOrEmail"
      );
    }

    // Max length
    if (
      errors.userNameOrEmail
        ?.message ===
        "Username or E-mail address must be less than 35 characters" &&
      userNameOrEmail.length <= 35
    ) {
      clearErrors(
        "userNameOrEmail"
      );
    }
  }, [
    userNameOrEmail,
    isSubmitted,
    errors.userNameOrEmail,
    clearErrors,
  ]);

  // ---------------------------------------------
  // PASSWORD VALIDATION CLEANUP
  // ---------------------------------------------

  useEffect(() => {
    // Server error disappears as soon as
    // user starts typing again.
    if (
      errors.password?.type ===
        "server" &&
      password.length > 0
    ) {
      clearErrors("password");
    }

    if (!isSubmitted) {
      return;
    }

    // Required
    if (
      password.length > 0 &&
      errors.password?.message ===
        "Please enter your password"
    ) {
      clearErrors("password");
    }

    // Min
    if (
      password.length >= 8 &&
      errors.password?.message ===
        "Password must be at least 8 characters"
    ) {
      clearErrors("password");
    }

    // Max
    if (
      errors.password?.message ===
        "Password must be less than 25 characters" &&
      password.length <= 25
    ) {
      clearErrors("password");
    }

    // Regex
    if (
      errors.password?.message ===
        "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&*)" &&
      PASSWORD_REGEX.test(password)
    ) {
      clearErrors("password");
    }
  }, [
    password,
    isSubmitted,
    errors.password,
    clearErrors,
  ]);

  // ---------------------------------------------
  // INVALID CREDENTIALS
  // ---------------------------------------------

  useEffect(() => {
    if (
      error?.code ===
      "INVALID_CREDENTIALS"
    ) {
      const isEmail =
        EMAIL_REGEX.test(
          userNameOrEmail
        );

      setError("password", {
        type: "server",

        message: isEmail
          ? "The e-mail address and/or password you specified are not correct"
          : "The username and/or password you specified are not correct",
      });
    }
  }, [
    error,
    setError,
    userNameOrEmail,
  ]);

  // ---------------------------------------------
  // AUTH REDIRECT
  // ---------------------------------------------

  useEffect(() => {
    if (isAuthenticated) {
      navigate(
        redirectPath,
        {
          replace: true,
        }
      );
    }
  }, [
    isAuthenticated,
    navigate,
    redirectPath,
  ]);

  // ---------------------------------------------
  // RESET TURNSTILE ON ERROR
  // ---------------------------------------------

  useEffect(() => {
    if (error) {
      turnstileRef.current?.reset();

      setValue(
        "turnstileToken",
        ""
      );

      setIsTurnstileVerified(
        false
      );
    }
  }, [
    error,
    setValue,
  ]);

  // ---------------------------------------------
  // SOCIAL DEVELOPMENT FALLBACK
  // ---------------------------------------------

  const handleSocialLoginDevelopment =
    () => {
      alert(
        "🚧 This login option is currently under development."
      );
    };

  // ---------------------------------------------
  // GOOGLE
  // ---------------------------------------------

  const handleGoogleLogin =
    async () => {
      try {
        const url =
          await dispatch(
            getGoogleAuthUrl()
          ).unwrap();

        window.location.assign(url);
      } catch (err) {
        console.error(
          "Google login redirect failed:",
          err
        );
      }
    };

  // ---------------------------------------------
  // GITHUB
  // ---------------------------------------------

  const handleGithubLogin =
    async () => {
      try {
        const url =
          await dispatch(
            getGithubAuthUrl()
          ).unwrap();

        window.location.assign(url);
      } catch (err) {
        console.error(
          "Failed to get GitHub URL:",
          err
        );
      }
    };

  // ---------------------------------------------
  // INSTAGRAM
  // ---------------------------------------------

  const handleInstagramLogin =
    async () => {
      try {
        const url =
          await dispatch(
            getInstagramAuthUrl()
          ).unwrap();

        window.location.assign(url);
      } catch (err) {
        console.error(
          "Instagram login redirect failed:",
          err
        );
      }
    };

  // ---------------------------------------------
  // SNAPCHAT
  // ---------------------------------------------

  const handleSnapchatLogin =
    async () => {
      try {
        const url =
          await dispatch(
            getSnapchatAuthUrl()
          ).unwrap();

        window.location.assign(url);
      } catch (err) {
        console.error(
          "Snapchat login redirect failed:",
          err
        );
      }
    };

  // ---------------------------------------------
  // FACEBOOK
  // ---------------------------------------------

  const handleFacebookLogin =
    async () => {
      try {
        const url =
          await dispatch(
            getFacebookAuthUrl()
          ).unwrap();

        window.location.assign(url);
      } catch (err) {
        console.error(
          "Facebook login redirect failed:",
          err
        );
      }
    };

  // ---------------------------------------------
  // DISCORD
  // ---------------------------------------------

  const handleDiscordLogin =
    async () => {
      try {
        const url =
          await dispatch(
            getDiscordAuthUrl()
          ).unwrap();

        window.location.assign(url);
      } catch (err) {
        console.error(
          "Discord login redirect failed:",
          err
        );
      }
    };

  // ---------------------------------------------
  // PASSWORD VISIBILITY
  // ---------------------------------------------

  const togglePasswordVisibility =
    () => {
      setShowPassword(
        (prev) => !prev
      );
    };

// ---------------------------------------------
  // SUBMIT
  // ---------------------------------------------

  const onSubmit = async (data) => {
    // 1. INSTANT OFFLINE CHECK
    if (!navigator.onLine) {
      toast.error(
        "You are currently offline. Please check your internet connection."
      );
      return;
    }

    // Remember user
    if (data.rememberMe) {
      localStorage.setItem("rememberedUser", data.userNameOrEmail);
    } else {
      localStorage.removeItem("rememberedUser");
    }

    try {
      const user = await dispatch(loginUser(data)).unwrap();

      const redirectTo = searchParams.get("redirectTo") || "/explore7";

      if (redirectTo === "/game") {
        navigate(`/game?code=${user.currentSession}`, {
          replace: true,
        });
      } else {
        navigate(redirectTo, {
          replace: true,
        });
      }

      toast.success(`Welcome back, ${user.username}!`);

      localStorage.setItem("login-event", Date.now().toString());
      
    } catch (err) {
      // 1. Debugging ke liye console me log karein
      console.error("Login API Error:", err);

      // 2. NETWORK ERROR CHECK
      if (
        err?.message === "Network Error" ||
        err?.message === "Failed to fetch" ||
        err?.code === "ERR_NETWORK"
      ) {
        toast.error(
          "Unable to connect to the server. Please check your internet connection or try again later."
        );
      } 
      // 3. 500 SERVER ERROR CHECK (HTTP status available ho tab)
      else if (err?.status >= 500 || err?.code === "ERR_BAD_RESPONSE") {
        toast.error(
          "Internal Server Error. Our team is looking into it."
        );
      } 
      // 4. FIELD-SPECIFIC ERROR (Backend validation - e.g., Invalid credentials)
      else if (err?.field) {
        setError(err.field, {
          type: "manual",
          message: err.message,
        });
      } 
      // 5. STRING ERROR (Intercept "Something went wrong")
      else if (typeof err === "string") {
        if (err.toLowerCase().includes("something went wrong")) {
          toast.error(
            "Server Error: Unable to process your request at this time."
          );
        } else {
          toast.error(err); // Agar koi valid readable string error hai
        }
      } 
      // 6. OBJECT ERROR MESSAGE (Intercept generic errors)
      else if (err?.message || err?.error) {
        const msg = err.message || err.error;
        if (
          msg.toLowerCase().includes("something went wrong") ||
          msg.includes("500")
        ) {
          toast.error(
            "Internal Server Error: The system encountered an unexpected problem."
          );
        } else if (err?.code !== "TURNSTILE_FAILED") {
          toast.error(msg); // Agar backend proper message bhej raha hai (e.g. "User not found")
        }
      } 
      // 7. FINAL FALLBACK
      else {
        toast.error(
          "Login failed due to a server error. Please try again."
        );
      }
    }
  };

  return {
    // Form
    register,
    watch,
    setError,
    clearErrors,
    handleSubmit,
    setValue,

    errors,
    isSubmitted,

    // Values
    userNameOrEmail,
    password,

    // Auth
    loading,
    error,
    isAuthenticated,

    // UI
    showPassword,
    setShowPassword,
    togglePasswordVisibility,

    isTurnstileVerified,
    setIsTurnstileVerified,

    isHovered,
    setIsHovered,

    isLoaded,
    setIsLoaded,

    showShimmer,

    // Turnstile
    turnstileRef,
    handleTurnstileLoad,

    // Routing
    location,
    searchParams,
    redirectPath,

    // Submit
    onSubmit,

    // Social
    handleSocialLoginDevelopment,

    handleGoogleLogin,
    handleGithubLogin,
    handleInstagramLogin,
    handleSnapchatLogin,
    handleFacebookLogin,
    handleDiscordLogin,
  };
};