import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { OnboardingPage } from "@/pages/auth/OnboardingPage";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";

export function RequireAuth({ children }: { children: ReactNode }) {
  const {
    signedIn,
    isAuthLoaded,
    accountStatus,
    accountError,
    refreshAccount,
    signOutUser,
  } = useApp();

  if (!isAuthLoaded || (signedIn && accountStatus === "loading")) {
    return (
      <Layout>
        <Page>
          <p>Loading session...</p>
        </Page>
      </Layout>
    );
  }

  if (!signedIn) {
    return <Navigate to="/sign-in" replace />;
  }

  if (accountStatus === "needs_onboarding") {
    return <OnboardingPage />;
  }

  if (accountStatus === "error") {
    return (
      <Layout>
        <Page>
          <div className="narrow-card">
            <span className="eyebrow">Account connection</span>
            <h1>Unable to verify your account</h1>
            <p>{accountError || "The API could not be reached."}</p>
            <div className="form-actions">
              <button
                className="button secondary"
                onClick={() => void signOutUser()}
              >
                Sign out
              </button>
              <button
                className="button"
                onClick={() => void refreshAccount()}
              >
                Retry
              </button>
            </div>
          </div>
        </Page>
      </Layout>
    );
  }

  return children;
}
