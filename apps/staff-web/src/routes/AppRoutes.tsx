import { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { RequireStaffAuth } from "@/components/auth/RequireStaffAuth";
import { RequirePermission } from "@/components/auth/RequirePermission";
import { RoleHomeRedirect, Shell } from "@/layouts/Shell";
import { LoginPage } from "@/pages/auth/LoginPage";
import {
  BranchManagerDashboard,
  CshDashboard,
  FieldDashboard,
  SystemAdminDashboard,
  TshDashboard,
} from "@/pages/dashboard/RoleDashboards";
import { CasesPage } from "@/pages/CasesPage";
import { CaseDetailPage } from "@/pages/CaseDetailPage";
import { WalkInPage } from "@/pages/WalkInPage";
import { EscalationsPage } from "@/pages/EscalationsPage";
import { EscalationDetailPage } from "@/pages/EscalationDetailPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { NotificationsPage } from "@/pages/NotificationsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { SettingsPage } from "@/pages/SettingsPage";
import {
  AssignTaskPage,
  MyTasksPage,
  TaskDetailPage,
  TaskMonitorPage,
  TechnicalQueuePage,
} from "@/pages/tasks/TaskPages";
import {
  AdminAccountsPage,
  AdminBranchesPage,
  AuditPage,
  DelayRulesPage,
} from "@/pages/admin/AdminPages";
import { AdminCategoriesPage } from "@/pages/admin/CategoriesPage";
import { PropertyClaimsPage } from "@/pages/PropertyClaimsPage";
import type { StaffPermission } from "@/auth/permissions";

const wrapped = (child: ReactNode, permission: StaffPermission) => (
  <RequireStaffAuth>
    <Shell>
      <RequirePermission permission={permission}>{child}</RequirePermission>
    </Shell>
  </RequireStaffAuth>
);

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/sign-in/*" element={<LoginPage />} />
      <Route
        path="/dashboard"
        element={
          <RequireStaffAuth>
            <RoleHomeRedirect />
          </RequireStaffAuth>
        }
      />

      <Route path="/csh/dashboard" element={wrapped(<CshDashboard />, "dashboard")} />
      <Route path="/csh/cases" element={wrapped(<CasesPage />, "cases.view")} />
      <Route path="/csh/cases/:reference" element={wrapped(<CaseDetailPage />, "cases.view")} />
      <Route path="/csh/walk-ins/new" element={wrapped(<WalkInPage />, "cases.walkin")} />
      <Route path="/csh/property-claims" element={wrapped(<PropertyClaimsPage />, "claims.review")} />
      <Route path="/csh/escalations" element={wrapped(<EscalationsPage />, "escalations.first")} />
      <Route path="/csh/escalations/:id" element={wrapped(<EscalationDetailPage />, "escalations.first")} />
      <Route path="/csh/notifications" element={wrapped(<NotificationsPage />, "notifications")} />
      <Route path="/csh/profile" element={wrapped(<ProfilePage />, "profile")} />
      <Route path="/csh/settings" element={wrapped(<SettingsPage />, "profile")} />

      <Route path="/tsh/dashboard" element={wrapped(<TshDashboard />, "dashboard")} />
      <Route path="/tsh/queue" element={wrapped(<TechnicalQueuePage />, "technical.queue")} />
      <Route path="/tsh/cases/:reference" element={wrapped(<CaseDetailPage />, "technical.queue")} />
      <Route path="/tsh/assign" element={wrapped(<AssignTaskPage />, "technical.assign")} />
      <Route path="/tsh/monitor" element={wrapped(<TaskMonitorPage mode="monitor" />, "technical.monitor")} />
      <Route path="/tsh/verify" element={wrapped(<TaskMonitorPage mode="verify" />, "technical.verify")} />
      <Route path="/tsh/tasks/:id" element={wrapped(<TaskDetailPage />, "technical.monitor")} />
      <Route path="/tsh/notifications" element={wrapped(<NotificationsPage />, "notifications")} />
      <Route path="/tsh/profile" element={wrapped(<ProfilePage />, "profile")} />
      <Route path="/tsh/settings" element={wrapped(<SettingsPage />, "profile")} />

      <Route path="/surveyor/dashboard" element={wrapped(<FieldDashboard kind="survey" />, "dashboard")} />
      <Route path="/surveyor/tasks" element={wrapped(<MyTasksPage />, "tasks.survey")} />
      <Route path="/surveyor/tasks/:id" element={wrapped(<TaskDetailPage />, "tasks.survey")} />
      <Route path="/surveyor/history" element={wrapped(<TaskMonitorPage mode="history" />, "tasks.history")} />
      <Route path="/surveyor/cases/:reference" element={wrapped(<CaseDetailPage />, "tasks.survey")} />
      <Route path="/surveyor/notifications" element={wrapped(<NotificationsPage />, "notifications")} />
      <Route path="/surveyor/profile" element={wrapped(<ProfilePage />, "profile")} />
      <Route path="/surveyor/settings" element={wrapped(<SettingsPage />, "profile")} />

      <Route path="/plumber/dashboard" element={wrapped(<FieldDashboard kind="plumbing" />, "dashboard")} />
      <Route path="/plumber/tasks" element={wrapped(<MyTasksPage />, "tasks.plumbing")} />
      <Route path="/plumber/tasks/:id" element={wrapped(<TaskDetailPage />, "tasks.plumbing")} />
      <Route path="/plumber/history" element={wrapped(<TaskMonitorPage mode="history" />, "tasks.history")} />
      <Route path="/plumber/cases/:reference" element={wrapped(<CaseDetailPage />, "tasks.plumbing")} />
      <Route path="/plumber/notifications" element={wrapped(<NotificationsPage />, "notifications")} />
      <Route path="/plumber/profile" element={wrapped(<ProfilePage />, "profile")} />
      <Route path="/plumber/settings" element={wrapped(<SettingsPage />, "profile")} />

      <Route path="/branch-manager/dashboard" element={wrapped(<BranchManagerDashboard />, "dashboard")} />
      <Route path="/branch-manager/cases" element={wrapped(<CasesPage />, "cases.monitor")} />
      <Route path="/branch-manager/property-claims" element={wrapped(<PropertyClaimsPage />, "claims.review")} />
      <Route path="/branch-manager/cases/:reference" element={wrapped(<CaseDetailPage />, "cases.monitor")} />
      <Route path="/branch-manager/escalations" element={wrapped(<EscalationsPage />, "escalations.final")} />
      <Route path="/branch-manager/escalations/:id" element={wrapped(<EscalationDetailPage />, "escalations.final")} />
      <Route path="/branch-manager/reports" element={wrapped(<ReportsPage />, "reports")} />
      <Route path="/branch-manager/notifications" element={wrapped(<NotificationsPage />, "notifications")} />
      <Route path="/branch-manager/profile" element={wrapped(<ProfilePage />, "profile")} />
      <Route path="/branch-manager/settings" element={wrapped(<SettingsPage />, "profile")} />

      <Route path="/system-admin/dashboard" element={wrapped(<SystemAdminDashboard />, "dashboard")} />
      <Route path="/system-admin/accounts" element={wrapped(<AdminAccountsPage />, "admin.accounts")} />
      <Route path="/system-admin/branches" element={wrapped(<AdminBranchesPage />, "admin.branches")} />
      <Route path="/system-admin/categories" element={wrapped(<AdminCategoriesPage />, "admin.categories")} />
      <Route path="/system-admin/delay-rules" element={wrapped(<DelayRulesPage />, "admin.delay_rules")} />
      <Route path="/system-admin/audit" element={wrapped(<AuditPage />, "admin.audit")} />
      <Route path="/system-admin/profile" element={wrapped(<ProfilePage />, "profile")} />
      <Route path="/system-admin/settings" element={wrapped(<SettingsPage />, "profile")} />

      <Route path="/cases" element={<Navigate to="/csh/cases" replace />} />
      <Route path="/cases/:reference" element={<LegacyCaseRedirect />} />
      <Route path="/walk-ins/new" element={<Navigate to="/csh/walk-ins/new" replace />} />
      <Route path="/escalations" element={<Navigate to="/csh/escalations" replace />} />
      <Route path="/reports" element={<Navigate to="/branch-manager/reports" replace />} />
      <Route path="/configuration" element={<Navigate to="/system-admin/delay-rules" replace />} />
      <Route path="/property-claims" element={<Navigate to="/csh/property-claims" replace />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route
        path="*"
        element={
          <RequireStaffAuth>
            <Shell>
              <NotFoundPage />
            </Shell>
          </RequireStaffAuth>
        }
      />
    </Routes>
  );
}

function LegacyCaseRedirect() {
  return <Navigate to="/csh/cases" replace />;
}
