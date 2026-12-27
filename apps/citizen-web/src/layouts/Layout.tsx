import { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Bell,
  Building2,
  ClipboardList,
  Droplets,
  Home,
  LayoutDashboard,
  Search,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Brand } from "@/components/common/Brand";
import { LocaleSelect } from "@/components/common/LocaleSelect";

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

function PortalHeader() {
  const { t, signedIn, account, state } = useApp();
  const unread = state.notifications.filter((item) => !item.read).length;
  const initials = account?.displayName
    ? account.displayName
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "HT";
  return (
    <header className="portal-header">
      <div className="container nav-row">
        <Brand />
        <nav aria-label="Citizen navigation">
          <NavLink to="/home">
            <LayoutDashboard size={16} strokeWidth={1.85} />
            {t.dashboard}
          </NavLink>
          <NavLink to="/cases">
            <ClipboardList size={16} strokeWidth={1.85} />
            {t.navCases}
          </NavLink>
          <NavLink to="/properties">
            <Building2 size={16} strokeWidth={1.85} />
            {t.property}
          </NavLink>
          <NavLink
            to="/notifications"
            className="nav-inbox"
            aria-label={
              unread > 0
                ? `${t.navInbox}, ${unread} unread`
                : t.navInbox
            }
          >
            <Bell size={16} strokeWidth={1.85} />
            {t.navInbox}
            {unread > 0 && <b className="nav-badge">{unread}</b>}
          </NavLink>
        </nav>
        <LocaleSelect />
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
  );
}

export function Layout({
  children,
  portal = false,
}: {
  children: ReactNode;
  portal?: boolean;
}) {
  return (
    <div className="app-shell">
      {portal ? <PortalHeader /> : <PublicHeader />}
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
