import { Navigate } from "react-router-dom";

const AdminProtectedRoute = ({ children }) => {
    const userInfo = JSON.parse(localStorage.getItem("user"));

    // Not logged in
    if (!userInfo) {
        return <Navigate to="/login" replace />;
    }

    // Logged in but not admin
    if (userInfo.role !== "admin") {
        return <Navigate to="/user/dashboard" replace />;
    }

    return children;
};

export default AdminProtectedRoute;