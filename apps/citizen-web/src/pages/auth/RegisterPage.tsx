import { Link } from "react-router-dom";
import { SignUp } from "@clerk/react";
import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";

export function RegisterPage() {
  const { isClerkEnabled } = useApp();

  return (
    <Layout>
      <section className="auth-wrap container">
        <aside>
          <span className="eyebrow">Your citizen account</span>
          <h1>Better service starts here.</h1>
          <p>One household account can connect more than one home.</p>
        </aside>
        {isClerkEnabled ? (
          <div className="auth-form">
            <SignUp
              routing="path"
              path="/register"
              signInUrl="/sign-in"
              fallbackRedirectUrl="/home"
            />
          </div>
        ) : (
          <form className="auth-form">
            <span className="eyebrow">Get started</span>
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
      </section>
    </Layout>
  );
}
