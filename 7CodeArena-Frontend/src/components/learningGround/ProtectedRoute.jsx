// Example ProtectedRoute.js
import { Navigate, Outlet, useLocation } from "react-router";
import { useSelector } from "react-redux";

const ProtectedRoute = () => {
    const { isAuthenticated } = useSelector((state) => state.auth);
    const location = useLocation();

return isAuthenticated ? (
        <Outlet />
    ) : (
        <Navigate to={`/accounts/login?redirectTo=${location.pathname}`} replace />
    );
};


export default ProtectedRoute;