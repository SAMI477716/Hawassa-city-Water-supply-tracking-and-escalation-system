import { FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { SignIn } from "@clerk/react";
import { useStaff } from "@/context/StaffContext";
import { Brand } from "@/components/common/Brand";
import { clerkAppearance } from "@/auth/clerkAppearance";

export function LoginPage() {
  const { setSignedIn, isClerkEnabled } = useStaff();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const expired = params.get("reason") === "expired";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSignedIn(true);
    navigate("/dashboard");
  };

  return (
    <div className="login">
      <div className="login-stage">
        <div className="login-copy">
          <Brand />
          <p className="login-kicker">Hawassa Water · Staff portal</p>
          <h1>Every request matters. Every update counts.</h1>
          <p>
            Review citizen cases, assign field work, and keep Hawassa Water
            moving — one workspace for the branch.
          </p>
          <p className="login-alt">Review. Assign. Resolve. Stay informed.</p>
        </div>
        {isClerkEnabled ? (
          <div className="login-panel">
            {expired && (
              <div className="error" role="status">
                Your session expired. Please sign in again.
              </div>
            )}
            <SignIn
              routing="path"
              path="/sign-in"
              fallbackRedirectUrl="/dashboard"
              appearance={clerkAppearance}
            />
          </div>
        ) : (
          <form className="login-form" onSubmit={handleSubmit}>
            {expired && (
              <div className="error" role="status">
                Your session expired. Please sign in again.
              </div>
            )}
            <span className="eyebrow">Staff access</span>
            <h1>Welcome to the staff workspace</h1>
            <p>Provisioned accounts and explicit branch grants are required.</p>
            <label>
              Email
              <input
                required
                type="email"
                defaultValue="customer-service.demo@example.test"
              />
            </label>
            <label>
              Password
              <input
                required
                type="password"
                defaultValue="demo-password"
              />
            </label>
            <button className="button" type="submit">
              Sign in
            </button>
            <small>Local review demo · synthetic records only</small>
          </form>
        )}
      </div>
    </div>
  );
}
