import type { Locale } from "@hawassa/demo-data";
import { useStaff } from "@/context/StaffContext";
import { useTheme } from "@/theme/ThemeProvider";
import { useStaffLocale } from "@/i18n/LocaleProvider";
import { PageTitle } from "@/components/common/PageTitle";
import { ROLE_LABELS } from "@/auth/permissions";
import { updateStaffLocale } from "@/services/staffApi";

export function SettingsPage() {
  const { staffAccount, signOutUser, isClerkEnabled, getAuthToken, isLiveApiMode } = useStaff();
  const { theme, setTheme } = useTheme();
  const { locale, setLocale, t } = useStaffLocale();

  return (
    <>
      <PageTitle
        eyebrow="Account"
        title="Settings"
        body="For security, you are signed out after 30 minutes of inactivity."
      />
      <section className="panel config">
        <h2>{t.Appearance}</h2>
        <p>Choose a light or dark workspace. Text and controls stay readable in both modes.</p>
        <div className="theme-options" role="radiogroup" aria-label="Appearance">
          <button
            type="button"
            className={`theme-option${theme === "light" ? " active" : ""}`}
            aria-pressed={theme === "light"}
            onClick={() => setTheme("light")}
          >
            {t.Light}
          </button>
          <button
            type="button"
            className={`theme-option${theme === "dark" ? " active" : ""}`}
            aria-pressed={theme === "dark"}
            onClick={() => setTheme("dark")}
          >
            {t.Dark}
          </button>
        </div>
        <h2>{t.Language}</h2>
        <label>
          {t.Language}
          <select
            value={locale}
            onChange={(e) => {
              const next = e.target.value as Locale;
              setLocale(next);
              if (isLiveApiMode) {
                void getAuthToken().then((token) => {
                  if (token) return updateStaffLocale(token, next);
                });
              }
            }}
          >
            <option value="en">English</option>
            <option value="am">አማርኛ</option>
            <option value="sid">Sidama</option>
          </select>
        </label>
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
            {t["Sign out"]}
          </button>
        )}
      </section>
    </>
  );
}
