import { Link } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";

export function PhoneRegisterPage() {
  const { t } = useApp();
  return (
    <Layout>
      <Page>
        <Link className="back-link" to="/register">
          ← {t.back}
        </Link>
        <div className="narrow-card">
          <span className="eyebrow">Technical proof</span>
          <h1>{t.phoneTitle}</h1>
          <p>{t.phoneBody}</p>
          <label>
            Phone number
            <input type="tel" placeholder="+251 9…" />
          </label>
          <button className="button" disabled>
            Send Telegram code
          </button>
          <div className="notice warning">
            Provider credentials are not configured in the browser demo.
          </div>
        </div>
      </Page>
    </Layout>
  );
}
