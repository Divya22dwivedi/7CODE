import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod'; // or 'zod/v4'
import { Eye, EyeClosed } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { resetPassword, checkPasswordBreach } from "../../authSlice";
import { useDispatch, useSelector } from "react-redux";
import {NavLink, useNavigate, useParams } from 'react-router';
import { Turnstile } from '@marsidev/react-turnstile';
import toast from 'react-hot-toast';
import Typewriter from "../../components/learningGround/Typewriter";



import Header from '../../components/learningGround/Header';
import Footer2 from '../../components/learningGround/Footer';
import { TURNSTILE_SITE_KEY } from './login/loginConstants';

const baseChangePasswordSchema = z.object({

    password: z.string().min(1, "Please enter your new password").min(8, "New Password must be at least 8 characters").max(25,"New Password must be less than 25 characters").regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,25}$/,
        "New Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&*)"
      ),

        confirmPassword: z.string().min(1, "Please enter your new password again").min(8, "Confirm New Password must be at least 8 characters").max(25,"Confirm New Password must be less than 25 characters"),
        turnstileToken: z.string().min(1, "Please verify that you are not a robot")

  
 
});

const changePasswordSchema = baseChangePasswordSchema.refine((data) => data.password === data.confirmPassword, {
    message:"The passwords you entered do not match",
    path:["confirmPassword"]
})

function Resetpassword(){

    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
      const turnstileRef = useRef(); 
      const [isTurnstileVerified, setIsTurnstileVerified] = useState(false);

      const [showTurnstileShimmer, setShowTurnstileShimmer] = useState(true);

useEffect(() => {
  const timer = setTimeout(() => {
    setShowTurnstileShimmer(false);
  }, 1500);

  return () => clearTimeout(timer);
}, []);

      const { token } = useParams();

      
    

    // Redux and Navigation Hooks
        const dispatch = useDispatch();
        const navigate = useNavigate();
        const { isAuthenticated, loading, error } = useSelector((state) => state.auth);
    

    const { register, watch, setError, clearErrors, handleSubmit, setValue, formState: { errors, isSubmitted } } = useForm({ 
          resolver: zodResolver(changePasswordSchema),
          mode: "onSubmit",      // 👈 real-time validation
        reValidateMode: "onSubmit",
        });

        const password = watch("password", "");
const confirmPassword = watch("confirmPassword", "");

const getStrength = (pwd) => {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[!@#$%^&*]/.test(pwd)) score++;
  return score;
};

const strength = getStrength(password);


const passwordBreached = useSelector(
  (state) => state.auth.passwordBreached
);

const breachStatus = useSelector(
  (state) => state.auth.passwordBreachStatus
);

useEffect(() => {
  if (!password || password.length < 8) return;

  const timer = setTimeout(() => {
    dispatch(checkPasswordBreach(password));
  }, 700);

  return () => clearTimeout(timer);
}, [password, dispatch]);


useEffect(() => {
  if (!isSubmitted) return;

  if (passwordBreached) {
    setError("password", {
      type: "manual",
      message: "Please choose a safer one.",
    });
  } 
  else if (
    errors.password?.message === "Please choose a safer one."
  ) {
    clearErrors("password");
  }

}, [passwordBreached, isSubmitted, errors.password]);


useEffect(() => {
  if (!isSubmitted) return;

  if (
    isSubmitted &&
    password.length > 0 &&
    errors.password?.message === "Please enter your new password"
  ) {
    clearErrors("password");
  }
  if (isSubmitted && 
    password?.length >= 8 && 
    errors.password?.message === "New Password must be at least 8 characters"
  ) {
    clearErrors("password");
  }

  if (isSubmitted && errors.password?.message === "New Password must be less than 25 characters" && password.length <= 25) {
    clearErrors("password");
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,25}$/;
  if (
    isSubmitted && errors.password?.message ===
      "New Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&*)" &&
    passwordRegex.test(password)
  ) {
    clearErrors("password");
  }

}, [password, isSubmitted, errors.password, clearErrors]);

useEffect(() => {

    if (!isSubmitted) return;

   if (
    isSubmitted &&
    confirmPassword.length > 0 &&
    errors.confirmPassword?.message === "Please enter your new password again"
  ) {
    clearErrors("confirmPassword");
  }
  if (isSubmitted &&
     confirmPassword?.length >= 8 &&
    errors.confirmPassword?.message === "Confirm New Password must be at least 8 characters"
  ) {
    clearErrors("confirmPassword");
  }

   if (isSubmitted && errors.confirmPassword?.message === "Confirm New Password must be less than 25 characters" && confirmPassword.length <= 25) {
    clearErrors("confirmPassword");
  }

  if (
    isSubmitted && errors.confirmPassword?.message === "The passwords you entered do not match" &&
    confirmPassword === password
  ) {
    clearErrors("confirmPassword");
  }

}, [confirmPassword, password, isSubmitted, errors.confirmPassword, clearErrors]);

    const togglePasswordVisibility = () => {
        setShowPassword(prev=> !prev)
    }

    const togglePasswordVisibility2 = () => {
        setShowConfirmPassword(prev=> !prev)
    }

     // Redirect if already authenticated
    useEffect(() => {
        if (isAuthenticated) {
        navigate('/explore7', { replace: true });
        }
    }, [isAuthenticated], navigate);

     // Reset Turnstile if a server error occurs
      useEffect(() => {
        if (error) {
          turnstileRef.current?.reset();
          setValue("turnstileToken", "");
        }
      }, [error, setValue]);
    
    

    // Form Submit Handler
    const onSubmit = async (data) => {
  try {

    await dispatch(
  resetPassword({
    token,
    password: data.password,
    confirmPassword: data.confirmPassword,
    turnstileToken: data.turnstileToken
  })
).unwrap();

    toast.success("Password reset successfully");

    navigate("/accounts/login", { replace: true });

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

      toast.error("Failed to reset password");

    }

  }
};


    const CODEARENA_LOGO = "/7CodeArenaLogo2.webp"

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,25}$/;
  
  const isPasswordValid =
  passwordRegex.test(password) &&
  !errors.password;

  const isConfirmPasswordValid =
  confirmPassword === password &&
  confirmPassword.length >=8 &&
  !errors.confirmPassword;

    return(
        <div className="min-h-screen flex flex-col" style={{
            background: 'linear-gradient(90deg, #fce4ec 0%, #ffffff 50%, #e0f7fa 100%)',
            border: '1px solid rgba(0,0,0,0.05)' // Optional: subtle border to define edges
        }}>
            <Header/>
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
                                                      <Typewriter text="Change Password" />
                                  </h2>


                        <div className="w-full h-px bg-gray-500 mt-7" />

                        <form onSubmit={handleSubmit(onSubmit)} className="w-full">


                             {/*New Password input */}
                            <div className="text-gray-800 form-control relative w-full mt-7">
                              
                                                  {/* Relative container for input and eye */}
                                                  <div className="relative w-full">
                                                    <input
                                                  type={showPassword ? "text" : "password"}
                                                  placeholder="New Password*"
                                                  className={`
                                                    input input-bordered w-full pr-10
                                                    ${errors.password ? "input-error" : ""}
                                                    shadow-none
                                                    transition-[border-color,font-size] duration-300 ease-out
                                                    hover:border-black
                                                    hover:text-[1.05rem]
                                                    focus:text-[1.05rem]
                                                    focus:ring focus:ring-yellow-500 focus-ring-offset-1
                                                    focus:outline-none
                                                  `}
                                                  {...register("password")}
                                                />
                                                    <button
                                                      type="button"
                                                      onClick={togglePasswordVisibility}
                                                      className="absolute z-10 top-1/2 right-2 -translate-y-1/2 flex items-center text-gray-400 hover:text-[#455a64] transition-colors duration-200"
                                                    >
                                                      {showPassword ? <Eye size={15} /> : <EyeClosed size={15} />}
                                                    </button>
                                                
                                                    {/* Green tick */}
                                                  {isPasswordValid && (
                                                    <span className="absolute right-10 top-1/2 -translate-y-1/2 text-green-600 z-10">
                                                      ✓
                                                    </span>
                                                  )}
                                                  </div>
                                                
                                                  {/* Password strength bar */}
                                                  <div className="mt-2 min-h-[20px]">
                                                    <div className="flex gap-1">
                                                      {[1, 2, 3, 4].map((level) => (
                                                        <div
                                                          key={level}
                                                          className={`h-1 w-full rounded transition-all ${
                                                            strength >= level
                                                              ? level === 1
                                                                ? "bg-red-500"
                                                                : level === 2
                                                                ? "bg-yellow-500"
                                                                : level === 3
                                                                ? "bg-green-400"
                                                                : "bg-green-700"
                                                              : "bg-gray-300"
                                                          }`}
                                                        />
                                                      ))}
                                                    </div>
                                                
                                                    <p className="text-xs mt-1 text-gray-500 min-h-[1em]">
                                                      {strength === 1 && "Weak Password"}
                                                      {strength === 2 && "Fair Password"}
                                                      {strength === 3 && "Good Password"}
                                                      {strength === 4 && "Strong Password"}
                                                    </p>
                                                  </div>
                                                
                                                    {/* Breach Warning */}
                                                  <div>
                                                  {breachStatus === "checking" && (
                                                  <p className="text-xs text-gray-400">
                                                    Checking password safety…
                                                  </p>
                                                )}
                                                
                                                {breachStatus === "idle" && passwordBreached && (
                                                  <p className="text-xs text-orange-500">
                                                    ⚠️ This password appeared in known data breaches
                                                  </p>
                                                )}
                                                    </div>
                                                
                                                  {/* Error message */}
                                                  <div className="w-full text-left">
                                                    {isSubmitted && errors.password && (
                                                      <span className="block text-error text-sm">
                                                        {errors.password.message}
                                                      </span>
                                                    )}
                                                  </div>
                                                </div>


                                                        {/* New Password (again) input */}

                           <div className="text-gray-800 form-control relative w-full mt-2">
                            
              <div className="relative w-full">

            <input
  type={showConfirmPassword ? "text" : "password"}
  placeholder="Confirm New Password*"
  className={`
    input input-bordered w-full
    ${errors.confirmPassword ? "input-error" : ""}
    shadow-none
    transition-[border-color,font-size] duration-300 ease-out
    hover:border-black
    hover:text-[1.05rem]
    focus:text-[1.05rem]
    focus:ring focus:ring-yellow-500 focus-ring-offset-1
    focus:outline-none
  `}
  {...register("confirmPassword")}
/>
            <button 
              type="button"
              onClick={togglePasswordVisibility2}
              className="absolute z-10 top-1/2 -translate-y-1/2 right-0 flex items-center pr-3 text-gray-400 hover:text-[#455a64] transition-colors duration-200"
            >
              {showConfirmPassword ? <Eye size={15} /> : <EyeClosed size={15} />}
            </button>
            {/* Green tick */}
  {isConfirmPasswordValid && (
    <span className="absolute right-10 top-1/2 -translate-y-1/2 text-green-600 z-10">
      ✓
    </span>
  )}
            </div>
             <div className="w-full text-left mt-2">
    {isSubmitted && errors.confirmPassword && (
      <span className="block text-error text-sm">
        {errors.confirmPassword.message}
      </span>
    )}
  </div>
          </div>

                           

                             <div className="mt-5 flex flex-col items-center">

  <div className="relative w-[300px] h-[65px]">

    {/* Initial shimmer only */}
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

                            {/* Change Password Button */}

                                          <div className="form-control w-full mt-5 flex">
           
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
        Change Password
      </span>
    )}

    {loading && "Changing Password..."}
  </button>
</div>
          </div>

                           
                            
                        </form>
                        {/* Sign Up/ Sign In Link */}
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
            <Footer2></Footer2>

        </div>
    )
}
export default Resetpassword;
