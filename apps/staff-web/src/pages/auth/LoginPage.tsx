import { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { SignIn } from "@clerk/react";
import { useStaff } from "@/context/StaffContext";
import { Brand } from "@/components/common/Brand";

export function LoginPage() {
  const { setSignedIn, isClerkEnabled } = useStaff();
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSignedIn(true);
    navigate("/dashboard");
  };

  return (
    <div className="login">
      <Brand />
      {isClerkEnabled ? (
        <div style={{ gridColumn: 2, margin: "80px auto" }}>
          <SignIn
            routing="path"
            path="/sign-in"
            fallbackRedirectUrl="/dashboard"
          />
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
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
  );
}
