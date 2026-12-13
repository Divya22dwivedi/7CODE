import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router"; 
import { loginWithFacebook } from "../../authSlice"; // Ensure you've created this thunk

const FacebookCallback = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    // Guard to persist the 'lock' across multiple React renders
    const hasCalledBackend = useRef(false);

    useEffect(() => {
        const code = searchParams.get("code");

                const targetPath = searchParams.get("state") || "/7problem";


        // 1. Only proceed if code exists and we haven't triggered the call yet
        if (code && !hasCalledBackend.current) {
            hasCalledBackend.current = true; // Lock execution

            // 2. WIPE THE URL IMMEDIATELY
            // Removes ?code=... from address bar to prevent ghost re-runs
            setSearchParams({}, { replace: true });

            console.log("🚀 Executing single-use Facebook login");

            dispatch(loginWithFacebook(code))
                .unwrap()
                .then(() => {
                    // replace: true prevents back-button loop
                    navigate(targetPath , { replace: true }); 
                })
                .catch((err) => {
                    console.error("Facebook Login failed:", err);
                    // Handle OAuth errors gracefully
                    navigate("/accounts/login");
                });
        }
    }, [searchParams, dispatch, navigate, setSearchParams]);

    return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-[#1877F2] text-white">
            <div className="flex flex-col items-center gap-4">
                {/* Spinner with Facebook Blue theme branding */}
                <span className="loading loading-ring loading-lg"></span>
                <div className="text-center">
                    <p className="text-xl font-bold tracking-tight">Logging in with Facebook</p>
                    <p className="text-sm opacity-80">Finalizing your secure session...</p>
                </div>
            </div>
        </div>
    );
};

export default FacebookCallback;