import { Navigate } from "react-router-dom";
import { getStoredUser, ROLES } from "../auth/auth";

export default function ProtectedRoute({ allowedRoles, children }) {
  const user = getStoredUser();

  if (!user?.role) {
    return <Navigate to="/" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    if (user.role === ROLES.STUDENT) {
      return <Navigate to="/student" replace />;
    }
    if (user.role === ROLES.ADMIN) {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
}
