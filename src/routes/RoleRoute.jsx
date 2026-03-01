import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RoleRoute({ allow, children }) {
  const { user } = useAuth();

  if (!allow.includes(user?.role)) {
    return <Navigate to="/403" replace />;
  }

  return children;
}
