import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import UserDashboard from "./pages/UserDashboard";
import BookSlot from "./pages/BookSlot";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminDashboard from "./admin/pages/AdminDashboard";

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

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

      <Route path="/admin/*" element={<AdminDashboard />} />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

export default App;