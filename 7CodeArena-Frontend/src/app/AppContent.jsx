import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Routes, Route, useNavigate, useLocation } from "react-router";
import { Toaster } from "react-hot-toast";
import toast from "react-hot-toast";
import { X } from "lucide-react";

import AppRoutes from "./AppRoutes";
import Signup from "../pages/learningGround/Signup";
import Login from "../pages/learningGround/Login";

// Import your sync clear action
import { clearAuthState, checkAuth } from "../authSlice"; // Apne path ke hisaab se update karein

export default function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const state = location.state;

  const handleCloseModal = () => {
    const backPath = state?.backgroundLocation?.pathname || "/";
    const backSearch = state?.backgroundLocation?.search || "";

    navigate(backPath + backSearch, { replace: true });
  };

  // ---------------------------------------------
  // CROSS-TAB LOGOUT LISTENER
  // ---------------------------------------------
  useEffect(() => {
    const handleStorageChange = (event) => {
      
      // 🔴 1. LOGOUT EVENT: Dusre tab me logout hone par
      if (event.key === "logout-event") {
        dispatch(clearAuthState());
        
        if (state?.backgroundLocation) {
          navigate("/", { replace: true });
        }
        
        toast.error("You were logged out from another tab.", { 
          id: "cross-tab-logout" // Duplicate toast block karne ke liye
        });
      }

      // 🟢 2. LOGIN EVENT: Dusre tab me login hone par
      if (event.key === "login-event") {
        
        // Cookie browser me aa chuki hai, backend se silently user data fetch karein
        dispatch(checkAuth());
        
        // Agar is tab me signup/login modal khula tha, toh use band karke pichle page pe bhej dein
        if (state?.backgroundLocation) {
          const backPath = state.backgroundLocation.pathname;
          const backSearch = state.backgroundLocation.search;
          navigate(backPath + backSearch, { replace: true });
        }
        
        toast.success("Successfully synced login from another tab.", { 
          id: "cross-tab-login" 
        });
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [dispatch, navigate, state]);
  // ---------------------------------------------

  return (
    <>
      <Toaster
        position="top-center"
        reverseOrder={false}
        containerStyle={{
          zIndex: 99999,
        }}
      />

      <AppRoutes location={state?.backgroundLocation || location} />

      {state?.backgroundLocation && (
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={handleCloseModal}
        >
          <div
            className="relative w-full max-w-[370px] bg-white rounded-lg flex flex-col shadow-2xl overflow-hidden"
            style={{ maxHeight: "calc(100vh - 35px)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={handleCloseModal}
              className="absolute top-3 right-3 text-gray-800 hover:text-black z-[1002] p-1 hover:bg-white rounded-full transition-all"
            >
              <X size={24} />
            </button>

            <div className="overflow-y-auto custom-scrollbar flex-grow">
              <Routes>
                <Route
                  path="/accounts/login"
                  element={<Login isModal={true} onClose={handleCloseModal} />}
                />
                <Route
                  path="/accounts/signup"
                  element={<Signup isModal={true} onClose={handleCloseModal} />}
                />
              </Routes>
            </div>
          </div>
        </div>
      )}
    </>
  );
}