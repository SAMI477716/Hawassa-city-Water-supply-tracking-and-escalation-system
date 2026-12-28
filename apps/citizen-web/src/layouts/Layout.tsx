import { ReactNode, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Bell,
  Building2,
  ClipboardList,
  Droplets,
  Home,
  LayoutDashboard,
  PanelLeft,
  PanelLeftClose,
  Search,
  Settings,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Brand } from "@/components/common/Brand";
import { LocaleSelect } from "@/components/common/LocaleSelect";

const SIDEBAR_KEY = "hawassa-citizen-sidebar-collapsed";

function PublicHeader() {
  const { t, signedIn } = useApp();
  return (
    <>
      <div className="service-strip">
        <div className="container">
          <span>Serving Hawassa with accountable water services.</span>
          <LocaleSelect />
        </div>
      </div>
      <header className="public-header">
        <div className="container nav-row">
          <Brand />
          <nav aria-label="Main navigation">
            <NavLink to="/">
              <Home size={16} strokeWidth={1.85} />
              {t.navHome}
            </NavLink>
            <a href="/#services">
              <Droplets size={16} strokeWidth={1.85} />
              {t.navServices}
            </a>
            <NavLink to="/cases">
              <Search size={16} strokeWidth={1.85} />
              {t.navTrack}
            </NavLink>
          </nav>
          <Link className="button small" to={signedIn ? "/home" : "/sign-in"}>
            {signedIn ? t.dashboard : t.signIn}
          </Link>
        </div>
      </header>
    </>
  );
}

function PortalShell({ children }: { children: ReactNode }) {
  const { t, signedIn, account, state } = useApp();
  const [collapsed, setCollapsed] = useState(
    () => globalThis.localStorage?.getItem(SIDEBAR_KEY) === "1",
  );
  const unread = state.notifications.filter((item) => !item.read).length;
  const displayName = account?.displayName ?? "Citizen";
  const initials = displayName
    .split(/\s+/)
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

  const items = [
    { to: "/home", label: t.dashboard, icon: LayoutDashboard },
    { to: "/cases", label: t.navCases, icon: ClipboardList },
    { to: "/properties", label: t.property, icon: Building2 },
    { to: "/notifications", label: t.navInbox, icon: Bell, badge: unread },
    { to: "/settings", label: t.settings, icon: Settings },
  ];

  return (
    <div className={`app-shell portal-shell${collapsed ? " collapsed" : ""}`}>
      <aside className="sidebar" id="citizen-sidebar">
        <Brand />
        <nav aria-label="Citizen navigation">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={item.label}
                className={item.badge ? "nav-inbox" : undefined}
                aria-label={
                  item.badge
                    ? `${item.label}, ${item.badge} unread`
                    : item.label
                }
              >
                <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>{item.label}</span>
                {item.badge ? <b className="nav-badge">{item.badge}</b> : null}
              </NavLink>
            );
          })}
        </nav>
        <Link className="citizen-person" to="/settings" title={t.manageProfile}>
          <span>{initials}</span>
          <div>
            <strong>{displayName}</strong>
            <small>{t.settings}</small>
          </div>
        </Link>
      </aside>
      <div className="workspace">
        <header>
          <div className="workspace-title">
            <button
              type="button"
              className="sidebar-toggle"
              aria-controls="citizen-sidebar"
              aria-expanded={!collapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={toggleCollapsed}
            >
              {collapsed ? (
                <PanelLeft size={18} strokeWidth={1.85} aria-hidden="true" />
              ) : (
                <PanelLeftClose size={18} strokeWidth={1.85} aria-hidden="true" />
              )}
            </button>
            <strong>Citizen portal</strong>
          </div>
          <div className="header-actions">
            <LocaleSelect />
            {signedIn && (
              <Link
                className="icon-btn"
                to="/notifications"
                title={t.navInbox}
                aria-label={
                  unread
                    ? `${t.navInbox}, ${unread} unread`
                    : t.navInbox
                }
              >
                <Bell size={18} strokeWidth={1.85} aria-hidden="true" />
                {unread > 0 ? <b>{unread}</b> : null}
              </Link>
            )}
            {signedIn && (
              <Link
                className="avatar"
                to="/settings"
                title={t.manageProfile}
                aria-label={t.manageProfile}
              >
                {initials}
              </Link>
            )}
          </div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}

export function Layout({
  children,
  portal = false,
}: {
  children: ReactNode;
  portal?: boolean;
}) {
  if (portal) {
    return <PortalShell>{children}</PortalShell>;
  }

  return (
    <div className="app-shell">
      <PublicHeader />
      <main>{children}</main>
      <footer>
        <div className="container footer-grid">
          <Brand />
          <div>
            <strong>Dato Odahe branch</strong>
            <span>Monday–Friday · 8:30–17:30</span>
          </div>
          <div>
            <strong>Demo release</strong>
            <span>Synthetic records only</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
