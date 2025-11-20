// Components/AdminProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function AdminProtectedRoute({ children }) {
  const { isLoggedIn, isAdmin } = useAuth();

  if (!isLoggedIn || !isAdmin) {
    return <Navigate to="/adminlogin" replace />;
  }

  return children;
}
