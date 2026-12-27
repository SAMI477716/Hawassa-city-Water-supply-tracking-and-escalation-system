import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useStaff } from "@/context/StaffContext";
import { useIdleSession } from "@/hooks/useIdleSession";

export function SessionGuard() {
  const { signedIn, isAuthLoaded, signOutUser } = useStaff();
  const navigate = useNavigate();

  const expire = useCallback(() => {
    void signOutUser().then(() => {
      navigate("/sign-in?reason=expired", { replace: true });
    });
  }, [navigate, signOutUser]);

  useIdleSession(Boolean(isAuthLoaded && signedIn), "hawassa-staff-activity", expire);
  return null;
}
