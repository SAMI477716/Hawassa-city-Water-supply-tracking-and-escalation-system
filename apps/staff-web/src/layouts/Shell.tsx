import { ReactNode } from "react";
import { Link, Navigate, NavLink } from "react-router-dom";
import { useStaff } from "@/context/StaffContext";
import { Brand } from "@/components/common/Brand";
import {
  ROLE_LABELS,
  homePath,
  navItems,
  rolePrefix,
} from "@/auth/permissions";

export function Shell({ children }: { children: ReactNode }) {
  const { state, staffAccount, isClerkEnabled, signOutUser } = useStaff();
  const unread = state.notifications.filter((item) => !item.read).length;
  const displayName = staffAccount?.displayName ?? "Bekele Tesfaye";
  const roleCode = staffAccount?.roleCode ?? "customer_service_head";
  const roleLabel = ROLE_LABELS[roleCode] ?? roleCode;
  const branchName = staffAccount?.branchName ?? "Dato Odahe";
  const prefix = rolePrefix(roleCode);
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="staff-shell">
      <aside className="sidebar">
        <Brand />
        <nav aria-label="Staff workspace">
          {navItems(roleCode).map((item) => (
            <NavLink key={`${item.permission}-${item.to}`} to={item.to}>
              {item.icon} <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="branch-card">
          <small>
            {roleCode === "system_admin" ? "System scope" : "Operating branch"}
          </small>
          <strong>{roleCode === "system_admin" ? "Hawassa Water" : branchName}</strong>
          <span>{roleLabel}</span>
        </div>
        <div className="staff-person">
          <span>{initials}</span>
          <div>
            <strong>{displayName}</strong>
            <small>{roleLabel}</small>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header>
          <div>
            <span className="mobile-brand">HAWASSA</span>
            <strong>Staff workspace</strong>
          </div>
          <div className="header-actions">
            {roleCode !== "system_admin" && (
              <span className="branch-select">⌖ {branchName}</span>
            )}
            {navItems(roleCode).some((item) => item.permission === "notifications") && (
              <Link
                to={`${prefix}/notifications`}
                aria-label={`${unread} unread notifications`}
              >
                ♧<b>{unread}</b>
              </Link>
            )}
            <Link className="profile" to={`${prefix}/profile`} title="Profile">
              {initials}
            </Link>
            {isClerkEnabled && (
              <button
                className="button secondary"
                onClick={() => void signOutUser()}
                title="Sign out"
              >
                Sign out
              </button>
            )}
          </div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}

export function RoleHomeRedirect() {
  const { staffAccount } = useStaff();
  return <Navigate to={homePath(staffAccount?.roleCode)} replace />;
}
