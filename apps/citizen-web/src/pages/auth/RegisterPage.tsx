import { Link } from "react-router-dom";
import { SignUp } from "@clerk/react";
import { useApp } from "@/context/AppContext";
import { AuthShell } from "@/layouts/AuthShell";
import { clerkAppearance } from "@/auth/clerkAppearance";

export function RegisterPage() {
  const { isClerkEnabled } = useApp();

  return (
    <AuthShell>
      {isClerkEnabled ? (
        <div className="auth-form">
          <SignUp
            routing="path"
            path="/register"
            signInUrl="/sign-in"
            fallbackRedirectUrl="/home"
            appearance={clerkAppearance}
          />
          <p className="form-foot">
            Or <Link to="/register/phone">register with Telegram code</Link>
          </p>
        </div>
      ) : (
        <form className="auth-form">
          <h2>Create your account</h2>
          <label>
            Full name
            <input placeholder="Your full name" />
          </label>
          <label>
            Email
            <input type="email" placeholder="name@example.com" />
          </label>
          <label>
            Phone number
            <input type="tel" placeholder="+251 9…" />
          </label>
          <Link className="button" to="/sign-in">
            Continue with email
          </Link>
          <p className="form-foot">
            Or <Link to="/register/phone">register with Telegram code</Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
