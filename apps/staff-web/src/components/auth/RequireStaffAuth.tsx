import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useStaff } from "@/context/StaffContext";

export function RequireStaffAuth({ children }: { children: ReactNode }) {
  const { signedIn, isAuthLoaded, isStaffAuthorized, authError, signOutUser } =
    useStaff();

  if (!isAuthLoaded) {
    return (
      <div className="empty">
        <p>Verifying staff session...</p>
      </div>
    );
  }

  if (!signedIn) {
    return <Navigate to="/sign-in" replace />;
  }

  if (!isStaffAuthorized) {
    return (
      <div className="empty">
        <h1>Staff access required</h1>
        <p>{authError || "Your account does not have an active staff role."}</p>
        <button className="button" onClick={() => void signOutUser()}>
          Sign out
        </button>
      </div>
    );
  }

  return children;
}
