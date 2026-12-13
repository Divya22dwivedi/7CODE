// components/auth/OAuthCallback.jsx
import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router";
import toast from "react-hot-toast";

const OAuthCallback = ({ provider, loginThunk }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const loading = useRef(false);

 useEffect(() => {
  const handleLogin = async () => {
    const code = searchParams.get("code");
    const state = searchParams.get("state");

    if (!code) {
      navigate("/accounts/login", { replace: true });
      return;
    }

    if (loading.current) return;
    loading.current = true;

    setSearchParams({}, { replace: true });

    try {
      const data = await dispatch(loginThunk({ code, state })).unwrap();

      toast.success(`Welcome back, ${data.user.username}`);

      navigate(`/game?code=${data.user.currentSession}`, { replace: true });

    } catch (err) {
      console.error(`${provider} login failed`, err);
      toast.error(`${provider} login failed`);
      navigate("/accounts/login", { replace: true });
    }
  };

  handleLogin();
}, [dispatch, navigate, searchParams, setSearchParams, loginThunk, provider]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-[#0d1117] text-white">
      <div className="flex flex-col items-center gap-4">
        <span className="loading loading-spinner loading-lg text-primary"></span>
        <p className="text-lg">Connecting to {provider}...</p>
      </div>
    </div>
  );
};

export default OAuthCallback;