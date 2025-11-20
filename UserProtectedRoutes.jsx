import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function UserProtectedRoutes({ children }) {
  const { isLoggedIn } = useAuth();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
