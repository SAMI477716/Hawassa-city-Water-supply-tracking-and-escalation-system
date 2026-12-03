import { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { RequireStaffAuth } from "@/components/auth/RequireStaffAuth";
import { Shell } from "@/layouts/Shell";
import { LoginPage } from "@/pages/auth/LoginPage";
import { DashboardPage } from "@/pages/dashboard/DashboardPage";
import { CasesPage } from "@/pages/CasesPage";
import { CaseDetailPage } from "@/pages/CaseDetailPage";
import { WalkInPage } from "@/pages/WalkInPage";
import { PropertyClaimsPage } from "@/pages/PropertyClaimsPage";
import { EscalationsPage } from "@/pages/EscalationsPage";
import { EscalationDetailPage } from "@/pages/EscalationDetailPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { ConfigurationPage } from "@/pages/ConfigurationPage";
import { NotificationsPage } from "@/pages/NotificationsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

const wrapped = (child: ReactNode) => (
  <RequireStaffAuth>
    <Shell>{child}</Shell>
  </RequireStaffAuth>
);

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/sign-in/*" element={<LoginPage />} />
      <Route path="/dashboard" element={wrapped(<DashboardPage />)} />
      <Route path="/cases" element={wrapped(<CasesPage />)} />
      <Route path="/cases/:reference" element={wrapped(<CaseDetailPage />)} />
      <Route path="/walk-ins/new" element={wrapped(<WalkInPage />)} />
      <Route path="/property-claims" element={wrapped(<PropertyClaimsPage />)} />
      <Route path="/escalations" element={wrapped(<EscalationsPage />)} />
      <Route
        path="/escalations/:id"
        element={wrapped(<EscalationDetailPage />)}
      />
      <Route path="/reports" element={wrapped(<ReportsPage />)} />
      <Route path="/configuration" element={wrapped(<ConfigurationPage />)} />
      <Route path="/notifications" element={wrapped(<NotificationsPage />)} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={wrapped(<NotFoundPage />)} />
    </Routes>
  );
}
