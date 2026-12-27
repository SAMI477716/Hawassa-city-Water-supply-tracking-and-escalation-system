import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { useIdleSession } from "@/hooks/useIdleSession";

export function SessionGuard() {
  const { signedIn, isAuthLoaded, signOutUser } = useApp();
  const navigate = useNavigate();

  const expire = useCallback(() => {
    void signOutUser().then(() => {
      navigate("/sign-in?reason=expired", { replace: true });
    });
  }, [navigate, signOutUser]);

  useIdleSession(Boolean(isAuthLoaded && signedIn), "hawassa-citizen-activity", expire);
  return null;
}
