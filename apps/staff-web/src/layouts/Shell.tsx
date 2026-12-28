import { ReactNode, useState } from "react";
import { Link, Navigate, NavLink } from "react-router-dom";
import { PanelLeft, PanelLeftClose } from "lucide-react";
import { useStaff } from "@/context/StaffContext";
import { Brand } from "@/components/common/Brand";
import { NavIcon } from "@/components/common/NavIcon";
import { homePath, navItems, rolePrefix } from "@/auth/permissions";
import { useStaffLocale } from "@/i18n/LocaleProvider";
import { LocaleSelect } from "@/components/common/LocaleSelect";

const SIDEBAR_KEY = "hawassa-staff-sidebar-collapsed";

export function Shell({ children }: { children: ReactNode }) {
  const { state, staffAccount, isClerkEnabled, signOutUser } = useStaff();
  const { label, t, roleLabel } = useStaffLocale();
  const [collapsed, setCollapsed] = useState(
    () => globalThis.localStorage?.getItem(SIDEBAR_KEY) === "1",
  );
  const unread = state.notifications.filter((item) => !item.read).length;
  const displayName = staffAccount?.displayName ?? "Bekele Tesfaye";
  const roleCode = staffAccount?.roleCode ?? "customer_service_head";
  const roleName = roleLabel(roleCode);
  const branchName = staffAccount?.branchName ?? "Dato Odahe";
  const prefix = rolePrefix(roleCode);
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const toggleCollapsed = () => {
    setCollapsed((current) => {
      const next = !current;
      globalThis.localStorage?.setItem(SIDEBAR_KEY, next ? "1" : "0");
      return next;
    });
  };

  return (
    <div className={`staff-shell${collapsed ? " collapsed" : ""}`}>
      <aside className="sidebar" id="staff-sidebar">
        <Brand />
        <nav aria-label="Staff workspace">
          {navItems(roleCode).map((item) => {
            const text = label(item.label);
            return (
              <NavLink
                key={`${item.permission}-${item.to}`}
                to={item.to}
                title={text}
                aria-label={text}
              >
                <NavIcon name={item.icon} />
                <span>{text}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="branch-card">
          <small>
            {roleCode === "system_admin" ? t.systemScope : t.operatingBranch}
          </small>
          <strong>
            {roleCode === "system_admin" ? "Hawassa Water" : branchName}
          </strong>
          <span>{roleName}</span>
        </div>
        <div className="staff-person">
          <span>{initials}</span>
          <div>
            <strong>{displayName}</strong>
            <small>{roleName}</small>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header>
          <div className="workspace-title">
            <button
              type="button"
              className="sidebar-toggle"
              aria-controls="staff-sidebar"
              aria-expanded={!collapsed}
              aria-label={collapsed ? t.expandSidebar : t.collapseSidebar}
              title={collapsed ? t.expandSidebar : t.collapseSidebar}
              onClick={toggleCollapsed}
            >
              {collapsed ? (
                <PanelLeft size={18} strokeWidth={1.85} aria-hidden="true" />
              ) : (
                <PanelLeftClose size={18} strokeWidth={1.85} aria-hidden="true" />
              )}
            </button>
            <span className="mobile-brand">HAWASSA</span>
            <strong>{t.staffWorkspace}</strong>
          </div>
          <div className="header-actions">
            {roleCode !== "system_admin" && (
              <span className="branch-select">
                <NavIcon name="pin" size={14} /> {branchName}
              </span>
            )}
            {navItems(roleCode).some(
              (item) => item.permission === "notifications",
            ) && (
              <Link
                className="icon-btn"
                to={`${prefix}/notifications`}
                aria-label={`${unread} unread notifications`}
              >
                <NavIcon name="bell" />
                {unread > 0 && <b>{unread}</b>}
              </Link>
            )}
            <LocaleSelect />
            <Link className="profile" to={`${prefix}/profile`} title={t.Profile}>
              {initials}
            </Link>
            {isClerkEnabled && (
              <button
                className="button secondary"
                type="button"
                onClick={() => void signOutUser()}
                title={t["Sign out"]}
              >
                <NavIcon name="out" size={15} />
                {t["Sign out"]}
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
