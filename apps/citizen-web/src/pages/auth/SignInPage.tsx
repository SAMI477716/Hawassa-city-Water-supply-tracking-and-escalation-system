import { FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { SignIn } from "@clerk/react";
import { useApp } from "@/context/AppContext";
import { AuthShell } from "@/layouts/AuthShell";
import { clerkAppearance } from "@/auth/clerkAppearance";

export function SignInPage() {
  const { setSignedIn, t, isClerkEnabled } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const expired = params.get("reason") === "expired";

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSignedIn(true);
    navigate("/home");
  };

  return (
    <AuthShell>
      {isClerkEnabled ? (
        <div className="auth-form">
          {expired && (
            <div className="notice warning" role="status">
              {t.sessionExpired}
            </div>
          )}
          <SignIn
            routing="path"
            path="/sign-in"
            signUpUrl="/register"
            fallbackRedirectUrl="/home"
            appearance={clerkAppearance}
          />
        </div>
      ) : (
        <form className="auth-form" onSubmit={submit}>
          {expired && (
            <div className="notice warning" role="status">
              {t.sessionExpired}
            </div>
          )}
          <h2>Welcome back</h2>
          <p>Sign in to manage your applications and complaints.</p>
          <label>
            Email
            <input
              required
              type="email"
              defaultValue="hana.demo@example.test"
            />
          </label>
          <label>
            Password
            <input
              required
              minLength={8}
              type="password"
              defaultValue="demo-password"
            />
          </label>
          <button className="button" type="submit">
            {t.signIn}
          </button>
          <p className="form-foot">
            New to Hawassa Water? <Link to="/register">Create account</Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
