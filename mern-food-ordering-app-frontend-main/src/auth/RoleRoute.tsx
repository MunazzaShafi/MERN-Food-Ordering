import { Navigate, Outlet } from "react-router-dom";
import { useGetMyUser } from "@/api/MyUserApi";
import { Role } from "@/types";

type Props = {
  allowed: Role[];
};

const RoleRoute = ({ allowed }: Props) => {
  const { currentUser, isLoading } = useGetMyUser();

  if (isLoading) return null;

  // No role yet: send the person to choose one
  if (!currentUser?.role) return <Navigate to="/choose-role" replace />;

  // Wrong role for this page: send home
  if (!allowed.includes(currentUser.role)) return <Navigate to="/" replace />;

  return <Outlet />;
};

export default RoleRoute;