import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod'; 
import { forgotPassword } from "../../authSlice";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, useNavigate } from 'react-router';
import { useState, useEffect, useRef } from 'react';
import { Turnstile } from '@marsidev/react-turnstile';
import toast from 'react-hot-toast';
import Typewriter from "../../components/learningGround/Typewriter";


import Header from '../../components/learningGround/Header';
import Footer2 from '../../components/learningGround/Footer';
import LoginNoticeBar from './login/LoginNoticeBar';
import { TURNSTILE_SITE_KEY } from './login/loginConstants';

const blockedDomains = [
  "tempmail.com",
  "10minutemail.com",
  "mailinator.com",
  "guerrillamail.com",
  "yopmail.com",
];

const isDisposableEmail = (email) => {
  const domain = email.split("@")[1]?.toLowerCase();
  return blockedDomains.includes(domain);
};

const forgotPasswordSchema = z.object({
  emailId: z.string().min(1, "E-mail address is required").min(6, "E-mail address must be at least 6 characters").max(35,"EmailId must be less than 35 characters").regex(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "Invalid E-mail address").refine(
      (email) => !isDisposableEmail(email),
      "Disposable email addresses are not allowed"
    ),
  turnstileToken: z.string().min(1, "Please verify that you are not a robot")
});

function Forgotpassword() {
  const turnstileRef = useRef(); // Ref for resetting widget
  const [isTurnstileVerified, setIsTurnstileVerified] = useState(false);

  const [showTurnstileShimmer, setShowTurnstileShimmer] = useState(true);

useEffect(() => {
  const timer = setTimeout(() => {
    setShowTurnstileShimmer(false);
  }, 1500);

  return () => clearTimeout(timer);
}, []);
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);

 

  const { register, watch, setError, clearErrors, handleSubmit, setValue, formState: { errors, isSubmitted } } = useForm({ 
      resolver: zodResolver(forgotPasswordSchema),
      mode: "onSubmit",      // 👈 real-time validation
    reValidateMode: "onSubmit",
    });

    const emailId = watch("emailId", "");


    useEffect(() => {
    
      if (!isSubmitted) return;
    
      if (
        isSubmitted &&
        emailId.length > 0 &&
        errors.emailId?.message === "E-mail address is required"
      ) {
        clearErrors("emailId");
      }
    
       if (
        isSubmitted &&
        emailId.length >= 6 &&
        errors.emailId?.message === "E-mail address must be at least 6 characters"
      ) {
        clearErrors("emailId");
      }
    
      if (isSubmitted && errors.emailId?.message === "E-mail address must be less than 35 characters" && emailId.length <= 35) {
        clearErrors("emailId");
      }
    
      const emailIdRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    
      if (
        isSubmitted && errors.emailId?.message ===
          "Invalid E-mail address" &&
        emailIdRegex.test(emailId)
      ) {
        clearErrors("emailId");
      }
    
      if (
       isSubmitted && errors.emailId?.message === "Disposable email addresses are not allowed" &&
        !isDisposableEmail(emailId)
      ) {
        clearErrors("emailId");
      }
     
    }, [emailId, isSubmitted, errors.emailId, clearErrors]);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/explore7', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Reset Turnstile if a server error occurs
  useEffect(() => {
    if (error) {
      turnstileRef.current?.reset();
      setValue("turnstileToken", "");
    }
  }, [error, setValue]);

 

  const onSubmit = async (data) => {
  try {

    await dispatch(forgotPassword(data)).unwrap();

    toast.success("Password reset link sent to your email.");

  } catch (err) {

    if (err?.field) {
      setError(err.field, {
        type: "manual",
        message: err.message
      });

    } else if (typeof err === "string") {

      toast.error(err);

    } else if (err?.message) {

      toast.error(err.message);

    } else {

      toast.error("Failed to send reset link");

    }

  }
};


  const CODEARENA_LOGO = "/7CodeArenaLogo2.webp";


  return (
    <div className="auth-page min-h-screen flex flex-col" style={{
            background: 'linear-gradient(90deg, #fce4ec 0%, #ffffff 50%, #e0f7fa 100%)',
            border: '1px solid rgba(0,0,0,0.05)' // Optional: subtle border to define edges
        }}>
      <Header />
      <LoginNoticeBar />
      <main className="flex-grow flex items-center justify-center p-2">
        <div className="card w-full max-w-sm shadow-xl" style={{
            background: 'linear-gradient(90deg, #e0f7fa 0%, #ffffff 50%, #fce4ec 100%)',
            border: '1px solid rgba(0,0,0,0.05)' // Optional: subtle border to define edges
        }}>
          <div className="card-body items-center text-center px-8 py-4">
            <div
              className="
                group flex items-center gap-2 cursor-pointer
                transition-transform duration-300 ease-out
                hover:scale-105 active:scale-95
              "
            >
              <img
                src={CODEARENA_LOGO}
                alt="7CodeArena"
                className="h-20 w-20 select-none transition-transform duration-300 ease-out hover:scale-125"
              />
            </div>        
            <h2 className="card-title text-2xl select-none transition-transform duration-300 ease-out hover:scale-125 font-josefin-title">  
                                <Typewriter text="Reset Password" />
            </h2>

            <div className="w-full h-px bg-gray-500 mt-1" />

            <div className="w-full p-4 rounded-lg bg-yellow-100 text-yellow-900 text-sm mt-4 border border-yellow-400 text-left">
              Forgotten your password? Enter your e-mail address below, and we'll send you an e-mail allowing you to reset it.
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="w-full">
              <div className="text-gray-800 form-control relative w-full mt-6">
            <div className="relative w-full">
            <input
  type="email"
  placeholder=" "
  className={`
    input input-bordered w-full peer
    ${errors.emailId ? "input-error" : ""}
    shadow-none

    transition-[border-color,font-size] duration-300 ease-out
    hover:border-black
    hover:text-[1.05rem]

    focus:text-[1.05rem]
    focus:ring focus:ring-yellow-500 focus-ring-offset-1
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

           


                <div className="w-full text-left mt-2">
    {isSubmitted && errors.emailId && (
      <span className="block text-error text-sm">
        {errors.emailId.message}
      </span>
    )}
  </div>
          </div>

              {/* Turnstile Section */}
              <div className="mt-3 flex flex-col items-center">

  <div className="turnstile-container relative w-[300px] h-[65px]">

    {/* Shimmer - only for initial loading */}
    <div
      className={`
        absolute inset-0 rounded-md animate-shimmer z-10
        transition-opacity duration-300
        pointer-events-none
        ${showTurnstileShimmer ? "opacity-100" : "opacity-0"}
      `}
    />

    <Turnstile
      ref={turnstileRef}
      siteKey={TURNSTILE_SITE_KEY}

      onSuccess={(token) => {
        setValue("turnstileToken", token, {
          shouldValidate: true,
        });

        setIsTurnstileVerified(true);
      }}

      onExpire={() => {
        setValue("turnstileToken", "", {
          shouldValidate: true,
        });

        setIsTurnstileVerified(false);
      }}
    />

  </div>

  <div className="w-full text-left mt-2">
    {isSubmitted && errors.turnstileToken && (
      <span className="block text-error text-sm">
        {errors.turnstileToken.message}
      </span>
    )}
  </div>

</div>

              

              <div className="form-control w-full mt-4 flex">
           
<div
  className={`
    w-full
    ${loading || !isTurnstileVerified ? "cursor-not-allowed" : "cursor-pointer"}
  `}
>
  <button
    type="submit"
    disabled={loading || !isTurnstileVerified}
    className={`
      btn w-full border-none text-white
      bg-gradient-to-r from-[#455a64] to-[#1c313a]
      transition-all duration-300
      opacity-100
      disabled:opacity-60
      ${loading ? "loading" : ""}
      group
    `}
  >
    {!loading && (
      <span
        className="
          inline-block
          transform transition-transform duration-300 ease-out
          group-hover:scale-120
          group-active:scale-95
          font-noto
        "
      >
        Reset My Password
      </span>
    )}

    {loading && "Resetting Password..."}
  </button>
</div>
          </div>
            </form>

            <div className="w-full text-gray-800 mt-5 mb-1 text-sm flex justify-between items-center">
              <NavLink to="/accounts/signup" className="
    inline-block cursor-pointer
    font-bold

    text-[#455a64]

    transform transition-all duration-300 ease-out
    hover:scale-110

    hover:text-[#455a64]

    relative
    after:absolute after:left-0 after:-bottom-1
    after:h-[2px] after:w-0
    after:bg-[#00b8a3]
    after:transition-all after:duration-300
    hover:after:w-full
  ">
                Register
              </NavLink>
              <NavLink to="/accounts/login" className="
    inline-block cursor-pointer
    font-bold

    text-[#455a64]

    transform transition-all duration-300 ease-out
    hover:scale-110

    hover:text-[#455a64]

    relative
    after:absolute after:left-0 after:-bottom-1
    after:h-[2px] after:w-0
    after:bg-[#00b8a3]
    after:transition-all after:duration-300
    hover:after:w-full
  ">
                Sign In
              </NavLink>
            </div>
          </div>
        </div>
      </main>
      <Footer2 />
    </div>
  );
}
export default Forgotpassword;