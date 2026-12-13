import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router"; // Ensure this matches your router version
import { loginWithGithub } from "../../authSlice";

const GithubCallback = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    // useRef is the only way to persist a 'lock' across multiple React renders
    const hasCalledBackend = useRef(false);

    useEffect(() => {
        const code = searchParams.get("code");

        const targetPath = searchParams.get("state") || "/7problem";

        // 1. Only proceed if there is a code and we haven't locked the execution yet
        if (code && !hasCalledBackend.current) {
            hasCalledBackend.current = true; // Lock immediately

            // 2. WIPE THE URL IMMEDIATELY
            // This prevents the code from being visible to the next render/mount cycle
            setSearchParams({}, { replace: true });

            console.log("🚀 Executing single-use GitHub login");

            dispatch(loginWithGithub(code))
                .unwrap()
                .then(() => {
                    // replace: true prevents the user from clicking "Back" into the callback
                    navigate(targetPath, { replace: true }); 
                })
                .catch((err) => {
                    console.error("Login failed:", err);
                    // Handle the 'bad_verification_code' gracefully - it might just be a ghost render
                    if (err?.error !== 'bad_verification_code') {
                        navigate("/accounts/login");
                    }
                });
        }
    }, [searchParams, dispatch, navigate, setSearchParams]);

    return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-[#0d1117] text-white">
            <div className="flex flex-col items-center gap-4">
                {/* DaisyUI Loading Spinner */}
                <span className="loading loading-spinner loading-lg text-primary"></span>
                <div className="text-center">
                    <p className="text-xl font-medium tracking-tight">Verifying credentials</p>
                    <p className="text-sm text-gray-400">Please wait while we connect to GitHub...</p>
                </div>
            </div>
        </div>
    );
};

export default GithubCallback;