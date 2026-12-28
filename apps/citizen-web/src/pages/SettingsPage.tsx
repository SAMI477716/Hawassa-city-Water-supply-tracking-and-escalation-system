import { Locale, resetDemoState } from "@hawassa/demo-data";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/theme/ThemeProvider";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";

export function SettingsPage() {
  const {
    locale,
    setLocale,
    setState,
    t,
    account,
    accountEmail,
    signOutUser,
    isLiveApiMode,
  } = useApp();
  const { theme, setTheme } = useTheme();

  return (
    <Layout portal>
      <Page>
        <div className="page-title">
          <div>
            <span className="eyebrow">Account</span>
            <h1>{t.manageProfile}</h1>
            <p>{t.sessionHint}</p>
          </div>
        </div>
        <div className="panel settings-panel">
          <h2>{t.settings}</h2>
          <dl className="detail-list">
            <div>
              <dt>Name</dt>
              <dd>{account?.displayName ?? "Hana Tesfaye"}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{accountEmail || "—"}</dd>
            </div>
          </dl>
          <label>
            {t.appearance}
            <div className="theme-options" role="radiogroup" aria-label={t.appearance}>
              <button
                type="button"
                className={`theme-option${theme === "light" ? " active" : ""}`}
                aria-pressed={theme === "light"}
                onClick={() => setTheme("light")}
              >
                {t.lightMode}
              </button>
              <button
                type="button"
                className={`theme-option${theme === "dark" ? " active" : ""}`}
                aria-pressed={theme === "dark"}
                onClick={() => setTheme("dark")}
              >
                {t.darkMode}
              </button>
            </div>
          </label>
          <label>
            Preferred language
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
            >
              <option value="en">English</option>
              <option value="am">አማርኛ</option>
              <option value="sid">Sidama</option>
            </select>
          </label>
          <div className="form-actions">
            <button
              className="button"
              type="button"
              onClick={() => void signOutUser()}
            >
              {t.signOut}
            </button>
          </div>
          {!isLiveApiMode && (
            <>
              <hr />
              <button
                className="button danger"
                type="button"
                onClick={() => setState(resetDemoState())}
              >
                {t.reset}
              </button>
            </>
          )}
        </div>
      </Page>
    </Layout>
  );
}
