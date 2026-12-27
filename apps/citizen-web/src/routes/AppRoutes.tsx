import { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { HomePage } from "@/pages/HomePage";
import { SignInPage } from "@/pages/auth/SignInPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { PhoneRegisterPage } from "@/pages/auth/PhoneRegisterPage";
import { OnboardingPage } from "@/pages/auth/OnboardingPage";
import { DashboardHomePage } from "@/pages/dashboard/HomePage";
import { PropertiesPage } from "@/pages/PropertiesPage";
import { CaseFormPage } from "@/pages/CaseFormPage";
import { SubmittedPage } from "@/pages/SubmittedPage";
import { CasesPage } from "@/pages/CasesPage";
import { CaseDetailPage } from "@/pages/CaseDetailPage";
import { FollowUpPage } from "@/pages/FollowUpPage";
import { RespondPage } from "@/pages/RespondPage";
import { ActionSentPage } from "@/pages/ActionSentPage";
import { NotificationsPage } from "@/pages/NotificationsPage";
import { SettingsPage } from "@/pages/SettingsPage";

const secure = (node: ReactNode) => <RequireAuth>{node}</RequireAuth>;

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/sign-in/*" element={<SignInPage />} />
      <Route path="/register/phone" element={<PhoneRegisterPage />} />
      <Route path="/register/*" element={<RegisterPage />} />
      <Route path="/onboarding" element={secure(<OnboardingPage />)} />
      <Route path="/home" element={secure(<DashboardHomePage />)} />
      <Route path="/properties" element={secure(<PropertiesPage />)} />
      <Route path="/properties/link" element={secure(<PropertiesPage />)} />
      <Route
        path="/requests/new"
        element={secure(<CaseFormPage kind="service_request" />)}
      />
      <Route
        path="/complaints/new"
        element={secure(<CaseFormPage kind="complaint" />)}
      />
      <Route
        path="/submitted/:reference"
        element={secure(<SubmittedPage />)}
      />
      <Route path="/cases" element={secure(<CasesPage />)} />
      <Route path="/cases/:reference" element={secure(<CaseDetailPage />)} />
      <Route
        path="/cases/:reference/respond"
        element={secure(<RespondPage />)}
      />
      <Route
        path="/cases/:reference/follow-up"
        element={secure(<FollowUpPage />)}
      />
      <Route
        path="/cases/:reference/sent/:kind"
        element={secure(<ActionSentPage />)}
      />
      <Route path="/notifications" element={secure(<NotificationsPage />)} />
      <Route path="/settings" element={secure(<SettingsPage />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
