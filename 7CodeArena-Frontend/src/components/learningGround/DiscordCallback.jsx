import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router";
import { loginWithDiscord } from "../../authSlice";

const DiscordCallback = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    // This ref is our primary shield against multiple executions
    const hasExecuted = useRef(false);

    useEffect(() => {
        const code = searchParams.get("code");

                const targetPath = searchParams.get("state") || "/7problem";


        // 1. Strict Check: If no code or already running, EXIT IMMEDIATELY
        if (!code || hasExecuted.current) return;

        // 2. Lock it down immediately
        hasExecuted.current = true;

        // 3. Clear URL Params IMMEDIATELY to stop the dependency array from re-firing
        // We use a timeout of 0 to ensure it happens on the next tick after reading the code
        setSearchParams({}, { replace: true });

        const processLogin = async () => {
            console.log("🚀 Starting Discord Authentication...");
            try {
                await dispatch(loginWithDiscord(code)).unwrap();
                // Use { replace: true } to prevent back-button loops
                console.log(`✅ Login successful, redirecting to: ${targetPath}`);
                navigate(targetPath, { replace: true });
            } catch (err) {
                console.error("Discord Auth Error:", err);
                navigate("/accounts/login", { replace: true });
            }
        };

        processLogin();
        
    }, [searchParams, dispatch, navigate, setSearchParams]);

    return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-[#5865F2] text-white">
            <div className="flex flex-col items-center gap-4">
                <span className="loading loading-infinity loading-lg"></span>
                <p className="text-xl font-bold">Connecting Discord...</p>
                <p className="text-sm opacity-70">Securing your session...</p>
            </div>
        </div>
    );
};

export default DiscordCallback;