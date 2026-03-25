import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { hasRole } from "../../utils/roleUtils";

export default function RoleRoute({ children, allowedRoles = [] }) {
  const user = useSelector((state) => state.auth.user);

  if (!hasRole(user, allowedRoles)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
