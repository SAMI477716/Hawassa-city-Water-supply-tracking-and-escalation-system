import { FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { SignIn } from "@clerk/react";
import { useStaff } from "@/context/StaffContext";
import { Brand } from "@/components/common/Brand";
import { clerkAppearance } from "@/auth/clerkAppearance";
import { useStaffLocale } from "@/i18n/LocaleProvider";
import { LocaleSelect } from "@/components/common/LocaleSelect";

export function LoginPage() {
  const { setSignedIn, isClerkEnabled } = useStaff();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const expired = params.get("reason") === "expired";
  const { t } = useStaffLocale();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSignedIn(true);
    navigate("/dashboard");
  };

  return (
    <div className="login">
      <div className="login-lang">
        <LocaleSelect />
      </div>
      <div className="login-stage">
        <div className="login-copy">
          <Brand />
          <p className="login-kicker">{t.loginKicker}</p>
          <h1>{t.loginTitle}</h1>
          <p>{t.loginBody}</p>
          <p className="login-alt">{t.loginAlt}</p>
        </div>
        {isClerkEnabled ? (
          <div className="login-panel">
            {expired && (
              <div className="error" role="status">
                {t.sessionExpiredStaff}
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
            <span className="eyebrow">{t.staffAccess}</span>
            <h1>{t.welcomeStaff}</h1>
            <p>{t.staffSignInBlurb}</p>
            <label>
              {t.email}
              <input
                required
                type="email"
                defaultValue="customer-service.demo@example.test"
              />
            </label>
            <label>
              {t.password}
              <input
                required
                type="password"
                defaultValue="demo-password"
              />
            </label>
            <button className="button" type="submit">
              {t.signIn}
            </button>
            <small>{t.demoLoginNote}</small>
          </form>
        )}
      </div>
    </div>
  );
}
