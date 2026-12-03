import { Locale, resetDemoState } from "@hawassa/demo-data";
import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";

export function SettingsPage() {
  const { locale, setLocale, setState, t } = useApp();
  return (
    <Layout portal>
      <Page>
        <div className="page-title">
          <div>
            <span className="eyebrow">Account</span>
            <h1>{t.settings}</h1>
          </div>
        </div>
        <div className="narrow-card">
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
          <hr />
          <button
            className="button danger"
            onClick={() => setState(resetDemoState())}
          >
            {t.reset}
          </button>
        </div>
      </Page>
    </Layout>
  );
}
