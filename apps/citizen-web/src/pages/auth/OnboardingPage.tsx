import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";

export function OnboardingPage() {
  const { suggestedDisplayName, completeOnboarding, signOutUser } = useApp();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(suggestedDisplayName);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!displayName && suggestedDisplayName) {
      setDisplayName(suggestedDisplayName);
    }
  }, [suggestedDisplayName, displayName]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (displayName.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await completeOnboarding(displayName);
      navigate("/home", { replace: true });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to complete citizen account setup.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <Page>
        <div className="narrow-card">
          <span className="eyebrow">Citizen onboarding</span>
          <h1>Complete your household profile</h1>
          <p>
            Link your verified account to a Hawassa Water citizen household so
            you can submit and track service requests.
          </p>
          <form onSubmit={(e) => void submit(e)}>
            {error && <div className="notice error">{error}</div>}
            <label>
              Full name
              <input
                required
                minLength={2}
                maxLength={160}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your full name"
              />
            </label>
            <div className="form-actions">
              <button
                className="button secondary"
                type="button"
                onClick={() => void signOutUser()}
              >
                Sign out
              </button>
              <button className="button" type="submit" disabled={submitting}>
                {submitting ? "Creating account..." : "Continue to portal"}
              </button>
            </div>
          </form>
        </div>
      </Page>
    </Layout>
  );
}
