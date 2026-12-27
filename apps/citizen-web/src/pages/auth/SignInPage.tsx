import { FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { SignIn } from "@clerk/react";
import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";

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
    <Layout>
      <section className="auth-wrap container">
        <aside>
          <span className="eyebrow">Your citizen account</span>
          <h1>
            Your water services.
            <br />
            One secure account.
          </h1>
          <p>A simpler way to connect with Hawassa Water, wherever you are.</p>
          <ul>
            <li>Apply from anywhere</li>
            <li>Stay informed</li>
            <li>Have your voice heard</li>
          </ul>
        </aside>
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
            />
          </div>
        ) : (
          <form className="auth-form" onSubmit={submit}>
            {expired && (
              <div className="notice warning" role="status">
                {t.sessionExpired}
              </div>
            )}
            <span className="eyebrow">Welcome to your citizen portal</span>
            <h2>Welcome back</h2>
            <p>Log in to manage your applications and complaints.</p>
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
      </section>
    </Layout>
  );
}
