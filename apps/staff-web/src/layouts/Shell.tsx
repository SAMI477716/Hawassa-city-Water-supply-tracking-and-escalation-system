import { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { useStaff } from "@/context/StaffContext";
import { Brand } from "@/components/common/Brand";

export function Shell({ children }: { children: ReactNode }) {
  const { state, staffAccount, isClerkEnabled, signOutUser } = useStaff();
  const unread = state.notifications.filter((item) => !item.read).length;
  const displayName = staffAccount?.displayName ?? "Bekele Tesfaye";
  const roleLabel = staffAccount?.roleCode ?? "Customer Service Head";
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
          <NavLink to="/dashboard">
            ▦ <span>Dashboard</span>
          </NavLink>
          <NavLink to="/cases">
            ▤ <span>Service requests</span>
          </NavLink>
          <NavLink to="/walk-ins/new">
            ＋ <span>Walk-in entry</span>
          </NavLink>
          <NavLink to="/property-claims">
            ⌂ <span>Property claims</span>
          </NavLink>
          <NavLink to="/escalations">
            ⚑ <span>Escalations</span>
          </NavLink>
          <NavLink to="/reports">
            ▥ <span>Reports</span>
          </NavLink>
          <NavLink to="/configuration">
            ⚙ <span>Configuration</span>
          </NavLink>
        </nav>
        <div className="branch-card">
          <small>Operating branch</small>
          <strong>Dato Odahe</strong>
          <span>Review demo</span>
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
            <span className="branch-select">⌖ Dato Odahe</span>
            <Link to="/notifications" aria-label={`${unread} unread notifications`}>
              ♧<b>{unread}</b>
            </Link>
            {isClerkEnabled ? (
              <button
                className="profile"
                onClick={() => void signOutUser()}
                title="Sign out"
              >
                {initials}
              </button>
            ) : (
              <span className="profile">{initials}</span>
            )}
          </div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
