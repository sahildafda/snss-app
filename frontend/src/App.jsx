import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import UserDashboard from "./pages/UserDashboard";
import BookSlot from "./pages/BookSlot";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminProtectedRoute from "./routes/AdminProtectedRoute";
import Home from "./pages/Home";
import Blogs from "./pages/Blogs";
import BlogDetail from "./pages/BlogDetail";
import WhatsAppFloat from "./components/WhatsAppFloat";

const SmartDashboardRedirect = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user?.role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }
    if (user) {
      return <Navigate to="/user/dashboard" replace />;
    }
  } catch {
    // ignore parse error
  }
  return <Navigate to="/login" replace />;
};

function App() {
  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/home" />} />
        <Route path="/home" element={<Home />} />
        <Route path="/blogs" element={<Blogs />} />
        <Route path="/blogs/:slug" element={<BlogDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<SmartDashboardRedirect />} />

        {/* Protected User Routes */}
        <Route
          path="/user/dashboard"
          element={
            <ProtectedRoute>
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/book-slot"
          element={
            <ProtectedRoute>
              <BookSlot />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/*"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/home" />} />
      </Routes>
      <WhatsAppFloat />
    </>
  );
}

export default App;
