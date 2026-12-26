import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useStaff } from "@/context/StaffContext";
import {
  StaffPermission,
  hasPermission,
  homePath,
} from "@/auth/permissions";

export function RequirePermission({
  permission,
  children,
}: {
  permission: StaffPermission;
  children: ReactNode;
}) {
  const { staffAccount } = useStaff();
  if (!hasPermission(staffAccount?.roleCode, permission)) {
    return <Navigate to={homePath(staffAccount?.roleCode)} replace />;
  }
  return children;
}
