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
  registerUser,
  checkPasswordBreach,
  checkUsernameAvailability,
  checkEmailAvailability,
  getSnapchatAuthUrl,
  getInstagramAuthUrl,
  getGoogleAuthUrl,
  getDiscordAuthUrl,
  getFacebookAuthUrl,
  getGithubAuthUrl,
} from "../../../authSlice";

import { useForm } from "react-hook-form";

import {
  zodResolver,
} from "@hookform/resolvers/zod";

import toast from "react-hot-toast";

import {
  signupSchema,
} from "./signupSchema";

import {
  emailRegex,
  isDisposableEmail,
  getPasswordStrength,
  passwordRegex,
  usernameRegex,
} from "./signupHelpers";

export const useSignupForm = () => {
  const dispatch = useDispatch();

  const navigate = useNavigate();

  const location = useLocation();

  const [searchParams] =
    useSearchParams();

  const redirectPath =
    searchParams.get("redirectTo") ||
    "/explore7";

  const turnstileRef =
    useRef(null);

  const lastChecked =
    useRef("");

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [
    isTurnstileVerified,
    setIsTurnstileVerified,
  ] = useState(false);

  const [
    showTurnstileShimmer,
    setShowTurnstileShimmer,
  ] = useState(true);

  const [
    availabilityError,
    setAvailabilityError,
  ] = useState({
    username: null,
    emailId: null,
  });

  const {
    isAuthenticated,
    loading,
    error,
    passwordBreached,
    passwordBreachStatus,
    usernameStatus,
    emailStatus,
  } = useSelector((state) => ({
    isAuthenticated:
      state.auth.isAuthenticated,

    loading:
      state.auth.loading,

    error:
      state.auth.error,

    passwordBreached:
      state.auth.passwordBreached,

    passwordBreachStatus:
      state.auth.passwordBreachStatus,

    usernameStatus:
      state.auth.usernameStatus,

    emailStatus:
      state.auth.emailStatus,
  }));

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
    resolver: zodResolver(
      signupSchema
    ),

    mode: "onSubmit",

    reValidateMode: "onSubmit",

    // --- SET DEFAULT AVATAR VALUE ---
    defaultValues: {
      avatar: "",
    },
  });

  const username =
    watch("username", "");

  const password =
    watch("password", "");

  const confirmPassword =
    watch("confirmPassword", "");

  const emailId =
    watch("emailId", "");

  const state =
    watch("state", "");

  const avatar =
    watch("avatar");

  const strength =
    getPasswordStrength(password);

  // --------------------------------------------------
  // Turnstile shimmer
  // --------------------------------------------------

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTurnstileShimmer(false);
    }, 1500);

    return () =>
      clearTimeout(timer);
  }, []);

  // --------------------------------------------------
  // Password breach check
  // --------------------------------------------------

  useEffect(() => {
    if (
      !password ||
      password.length < 8
    ) {
      return;
    }

    const timer = setTimeout(() => {
      dispatch(
        checkPasswordBreach(password)
      );
    }, 700);

    return () =>
      clearTimeout(timer);
  }, [password, dispatch]);

  useEffect(() => {
    if (!isSubmitted) return;

    if (passwordBreached) {
      setError("password", {
        type: "manual",
        message:
          "Please choose a safer one.",
      });
    } else if (
      errors.password?.message ===
      "Please choose a safer one."
    ) {
      clearErrors("password");
    }
  }, [
    passwordBreached,
    isSubmitted,
    errors.password,
    setError,
    clearErrors,
  ]);

  // --------------------------------------------------
  // Username validation cleanup
  // --------------------------------------------------

  useEffect(() => {
    if (!isSubmitted) return;

    if (
      errors.username?.message ===
        "Username is required" &&
      username.length > 0
    ) {
      clearErrors("username");
    }

    if (
      errors.username?.message ===
        "Username must be at least 6 characters" &&
      username.length >= 6
    ) {
      clearErrors("username");
    }

    if (
      errors.username?.message ===
        "Username must be less than 35 characters" &&
      username.length <= 35
    ) {
      clearErrors("username");
    }

    if (
      errors.username?.message ===
        "Username must contain only letters, numbers, hyphens and underscores, and may not start and ends with a hyphen and underscore" &&
      usernameRegex.test(username)
    ) {
      clearErrors("username");
    }
  }, [
    username,
    isSubmitted,
    errors.username,
    clearErrors,
  ]);

  // --------------------------------------------------
  // Password validation cleanup
  // --------------------------------------------------

  useEffect(() => {
    if (!isSubmitted) return;

    if (
      password.length > 0 &&
      errors.password?.message ===
        "Please enter your password"
    ) {
      clearErrors("password");
    }

    if (
      password.length >= 8 &&
      errors.password?.message ===
        "Password must be at least 8 characters"
    ) {
      clearErrors("password");
    }

    if (
      errors.password?.message ===
        "Password must be less than 25 characters" &&
      password.length <= 25
    ) {
      clearErrors("password");
    }

    if (
      errors.password?.message ===
        "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&*)" &&
      passwordRegex.test(password)
    ) {
      clearErrors("password");
    }
  }, [
    password,
    isSubmitted,
    errors.password,
    clearErrors,
  ]);

  // --------------------------------------------------
  // Confirm password cleanup
  // --------------------------------------------------

  useEffect(() => {
    if (!isSubmitted) return;

    if (
      confirmPassword.length > 0 &&
      errors.confirmPassword?.message ===
        "Please enter your password again"
    ) {
      clearErrors("confirmPassword");
    }

    if (
      confirmPassword.length >= 8 &&
      errors.confirmPassword?.message ===
        "Confirm Password must be at least 8 characters"
    ) {
      clearErrors("confirmPassword");
    }

    if (
      errors.confirmPassword?.message ===
        "Confirm Password must be less than 25 characters" &&
      confirmPassword.length <= 25
    ) {
      clearErrors("confirmPassword");
    }

    if (
      errors.confirmPassword?.message ===
        "The passwords you entered do not match" &&
      confirmPassword === password
    ) {
      clearErrors("confirmPassword");
    }
  }, [
    confirmPassword,
    password,
    isSubmitted,
    errors.confirmPassword,
    clearErrors,
  ]);

  // --------------------------------------------------
  // Email validation cleanup
  // --------------------------------------------------

  useEffect(() => {
    if (!isSubmitted) return;

    if (
      emailId.length > 0 &&
      errors.emailId?.message ===
        "E-mail address is required"
    ) {
      clearErrors("emailId");
    }

    if (
      emailId.length >= 6 &&
      errors.emailId?.message ===
        "E-mail address must be at least 6 characters"
    ) {
      clearErrors("emailId");
    }

    if (
      errors.emailId?.message ===
        "E-mail address must be less than 35 characters" &&
      emailId.length <= 35
    ) {
      clearErrors("emailId");
    }

    if (
      errors.emailId?.message ===
        "Invalid E-mail address" &&
      emailRegex.test(emailId)
    ) {
      clearErrors("emailId");
    }

    if (
      errors.emailId?.message ===
        "Disposable email addresses are not allowed" &&
      !isDisposableEmail(emailId)
    ) {
      clearErrors("emailId");
    }
  }, [
    emailId,
    isSubmitted,
    errors.emailId,
    clearErrors,
  ]);

  // --------------------------------------------------
  // Username availability
  // --------------------------------------------------

  useEffect(() => {
    if (
      !username ||
      username.length < 6
    ) {
      return;
    }

    const timeout = setTimeout(() => {
      if (
        lastChecked.current === username
      ) {
        return;
      }

      lastChecked.current = username;

      dispatch(
        checkUsernameAvailability(
          username
        )
      );
    }, 500);

    return () =>
      clearTimeout(timeout);
  }, [username, dispatch]);

  // --------------------------------------------------
  // Email availability
  // --------------------------------------------------

  useEffect(() => {
    if (
      !emailId ||
      !emailId.includes("@")
    ) {
      return;
    }

    const timeout = setTimeout(() => {
      dispatch(
        checkEmailAvailability(
          emailId
        )
      );
    }, 500);

    return () =>
      clearTimeout(timeout);
  }, [emailId, dispatch]);

  // --------------------------------------------------
  // Availability errors
  // --------------------------------------------------

  useEffect(() => {
    if (usernameStatus === "taken") {
      const message =
        "A user is already registered with this Username";

      setAvailabilityError((prev) => ({
        ...prev,
        username: message,
      }));

      if (
        errors.username?.message !==
        message
      ) {
        setError("username", {
          type: "manual",
          message,
        });
      }
    }
  }, [
    usernameStatus,
    errors.username?.message,
    setError,
  ]);

  useEffect(() => {
    if (emailStatus === "taken") {
      const message =
        "A user is already registered with this E-mail address";

      setAvailabilityError((prev) => ({
        ...prev,
        emailId: message,
      }));

      if (
        errors.emailId?.message !==
        message
      ) {
        setError("emailId", {
          type: "manual",
          message,
        });
      }
    }
  }, [
    emailStatus,
    errors.emailId?.message,
    setError,
  ]);

  useEffect(() => {
    if (
      usernameStatus ===
      "available"
    ) {
      setAvailabilityError((prev) => ({
        ...prev,
        username: null,
      }));

      clearErrors("username");
    }
  }, [
    usernameStatus,
    clearErrors,
  ]);

  useEffect(() => {
    if (
      emailStatus === "available"
    ) {
      setAvailabilityError((prev) => ({
        ...prev,
        emailId: null,
      }));

      clearErrors("emailId");
    }
  }, [
    emailStatus,
    clearErrors,
  ]);

  // --------------------------------------------------
  // Authentication redirect
  // --------------------------------------------------

  useEffect(() => {
    if (isAuthenticated) {
      navigate(
        redirectPath,
        { replace: true }
      );
    }
  }, [
    isAuthenticated,
    navigate,
    redirectPath,
  ]);

  // --------------------------------------------------
  // Reset Turnstile on auth error
  // --------------------------------------------------

  useEffect(() => {
    if (error) {
      turnstileRef.current?.reset();

      setValue(
        "turnstileToken",
        ""
      );

      setIsTurnstileVerified(false);
    }
  }, [
    error,
    setValue,
  ]);

  // --------------------------------------------------
  // Social login
  // --------------------------------------------------

  const handleSocialLoginDevelopment =
    () => {
      alert(
        "🚧 This login option is currently under development."
      );
    };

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

  // --------------------------------------------------
  // Submit
  // --------------------------------------------------

  const onSubmit = async (data) => {
    // 1. INSTANT OFFLINE CHECK
    if (!navigator.onLine) {
      toast.error("You are currently offline. Please check your internet connection.");
      return;
    }

    if (usernameStatus === "taken") {
      setError("username", {
        type: "manual",
        message: "Username is already taken",
      });
      return;
    }

    if (emailStatus === "taken") {
      setError("emailId", {
        type: "manual",
        message: "Email is already registered",
      });
      return;
    }

    if (availabilityError.username || availabilityError.emailId) {
      if (availabilityError.username) {
        setError("username", {
          type: "manual",
          message: availabilityError.username,
        });
      }
      if (availabilityError.emailId) {
        setError("emailId", {
          type: "manual",
          message: availabilityError.emailId,
        });
      }
      return;
    }

    if (usernameStatus === "checking" || emailStatus === "checking") {
      toast("Please wait, checking availability...");
      return;
    }

    try {
      const user = await dispatch(registerUser(data)).unwrap();

      const redirectTo = searchParams.get("redirectTo") || "/explore7";

      if (redirectTo === "/game") {
        navigate(`/game?code=${user.currentSession}`, { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }

      toast.success(`Account created! Welcome, ${user.username}`);

      localStorage.setItem("login-event", Date.now().toString());
      
    } catch (err) {
      // 1. Debugging ke liye console me print karo taaki exact backend error dikhe
      console.error("Signup API Error:", err);

      // 2. BACKEND/SERVER DOWN YA NETWORK ERROR CHECK
      if (
        err?.message === "Network Error" || 
        err?.message === "Failed to fetch" ||
        err?.code === "ERR_NETWORK"
      ) {
        toast.error("Unable to connect to the server. Please check your internet or try again later.");
      } 
      
      // 3. 500 SERVER ERROR CHECK (Agar HTTP status code available ho)
      else if (err?.status >= 500 || err?.code === "ERR_BAD_RESPONSE") {
        toast.error("Internal Server Error. Our team is looking into it.");
      } 
      
      // 4. FIELD-SPECIFIC ERROR (Backend validation errors)
      else if (err?.field) {
        setError(err.field, {
          type: "manual",
          message: err.message,
        });
      } 
      
      // 5. STRING ERROR (Yahan intercept karenge "Something went wrong" ko)
      else if (typeof err === "string") {
        if (err.toLowerCase().includes("something went wrong")) {
          toast.error("Server Error: Unable to process request at this time.");
        } else {
          toast.error(err);
        }
      } 
      
      // 6. OBJECT ERROR MESSAGE (Yahan bhi intercept karenge)
      else if (err?.message || err?.error) {
        const msg = err.message || err.error;
        if (msg.toLowerCase().includes("something went wrong") || msg.includes("500")) {
          toast.error("Internal Server Error: The backend encountered a problem.");
        } else {
          toast.error(msg);
        }
      } 
      
      // 7. FINAL FALLBACK
      else {
        toast.error("Internal Server Error. Please try again later.");
      }
    }
  };

  // --------------------------------------------------
  // UI validity
  // --------------------------------------------------

  const isUsernameValid =
    usernameRegex.test(
      username
    ) &&
    !errors.username;

  const isEmailValid =
    emailRegex.test(emailId) &&
    !isDisposableEmail(
      emailId
    ) &&
    !errors.emailId;

  const isPasswordValid =
    passwordRegex.test(
      password
    ) &&
    !errors.password;

  const isConfirmPasswordValid =
    confirmPassword ===
      password &&
    confirmPassword.length >= 8 &&
    !errors.confirmPassword;

  return {
    register,
    watch,
    setValue,
    setError,
    clearErrors,
    handleSubmit,

    errors,
    isSubmitted,

    username,
    password,
    confirmPassword,
    emailId,
    state,
    avatar, // <-- Expose avatar variable to hook consumers

    strength,

    loading,
    error,

    passwordBreached,
    passwordBreachStatus,

    usernameStatus,
    emailStatus,

    availabilityError,

    isUsernameValid,
    isEmailValid,
    isPasswordValid,
    isConfirmPasswordValid,

    showPassword,
    setShowPassword,

    showConfirmPassword,
    setShowConfirmPassword,

    isTurnstileVerified,
    setIsTurnstileVerified,

    showTurnstileShimmer,

    turnstileRef,

    location,
    redirectPath,
    searchParams,

    onSubmit,

    handleSocialLoginDevelopment,
    handleGoogleLogin,
    handleGithubLogin,
    handleInstagramLogin,
    handleSnapchatLogin,
    handleFacebookLogin,
    handleDiscordLogin,
  };
};