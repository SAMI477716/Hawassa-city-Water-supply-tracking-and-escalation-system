import { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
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
            <NavLink to="/">{t.navHome}</NavLink>
            <a href="/#services">{t.navServices}</a>
            <NavLink to="/cases">{t.navTrack}</NavLink>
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
  const { t, signedIn, signOutUser, account } = useApp();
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
          <NavLink to="/home">{t.dashboard}</NavLink>
          <NavLink to="/cases">{t.navCases}</NavLink>
          <NavLink to="/properties">{t.property}</NavLink>
          <NavLink to="/notifications">{t.navInbox}</NavLink>
        </nav>
        <LocaleSelect />
        {signedIn && (
          <button
            className="avatar"
            onClick={() => void signOutUser()}
            title="Sign out"
          >
            {initials}
          </button>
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
