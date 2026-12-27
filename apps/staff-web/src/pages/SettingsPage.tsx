import { useStaff } from "@/context/StaffContext";
import { useTheme } from "@/theme/ThemeProvider";
import { PageTitle } from "@/components/common/PageTitle";
import { ROLE_LABELS } from "@/auth/permissions";

export function SettingsPage() {
  const { staffAccount, signOutUser, isClerkEnabled } = useStaff();
  const { theme, setTheme } = useTheme();

  return (
    <>
      <PageTitle
        eyebrow="Account"
        title="Settings"
        body="For security, you are signed out after 30 minutes of inactivity."
      />
      <section className="panel config">
        <h2>Appearance</h2>
        <p>Choose a light or dark workspace. Text and controls stay readable in both modes.</p>
        <div className="theme-options" role="radiogroup" aria-label="Appearance">
          <button
            type="button"
            className={`theme-option${theme === "light" ? " active" : ""}`}
            aria-pressed={theme === "light"}
            onClick={() => setTheme("light")}
          >
            Light
          </button>
          <button
            type="button"
            className={`theme-option${theme === "dark" ? " active" : ""}`}
            aria-pressed={theme === "dark"}
            onClick={() => setTheme("dark")}
          >
            Dark
          </button>
        </div>
        <h2>Signed in as</h2>
        <dl>
          <div>
            <dt>Name</dt>
            <dd>{staffAccount?.displayName ?? "—"}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>
              {ROLE_LABELS[staffAccount?.roleCode ?? ""] ??
                staffAccount?.roleCode ??
                "—"}
            </dd>
          </div>
          <div>
            <dt>Branch</dt>
            <dd>{staffAccount?.branchName ?? "System scope"}</dd>
          </div>
        </dl>
        {isClerkEnabled && (
          <button className="button" type="button" onClick={() => void signOutUser()}>
            Sign out
          </button>
        )}
      </section>
    </>
  );
}
