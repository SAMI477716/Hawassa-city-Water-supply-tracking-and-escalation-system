import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";

export function SubmittedPage() {
  const { reference } = useParams();
  const { t } = useApp();
  const [copied, setCopied] = useState(false);

  const copyReference = async () => {
    if (!reference) return;
    try {
      await navigator.clipboard.writeText(reference);
    } catch {
      window.prompt("Copy this reference number", reference);
    }
    setCopied(true);
  };

  return (
    <Layout portal>
      <Page>
        <div className="receipt panel">
          <span className="success-mark">✓</span>
          <span className="eyebrow">Success</span>
          <h1>{t.confirmation}</h1>
          <p>Keep this reference to track the request.</p>
          <code>{reference}</code>
          {copied && (
            <div className="notice" role="status">
              {t.copiedRef}
            </div>
          )}
          <div className="actions">
            <button className="button secondary" onClick={() => void copyReference()}>
              {t.copyRef}
            </button>
            <Link className="button" to={`/cases/${reference}`}>
              Track request
            </Link>
          </div>
        </div>
      </Page>
    </Layout>
  );
}
