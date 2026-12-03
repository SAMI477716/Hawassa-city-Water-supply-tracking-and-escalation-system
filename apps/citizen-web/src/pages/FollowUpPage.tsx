import { FormEvent, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";

export function FollowUpPage() {
  const { reference } = useParams();
  const { t, submitCaseFollowUp } = useApp();
  const navigate = useNavigate();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await submitCaseFollowUp(reference!, reason);
      navigate(`/cases/${reference}`);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to submit follow-up",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout portal>
      <Page>
        <Link className="back-link" to={`/cases/${reference}`}>
          ← {t.back}
        </Link>
        <div className="narrow-card">
          <span className="eyebrow">Case {reference}</span>
          <h1>{t.followUp}</h1>
          <p>
            Explain why this request needs branch review. One open follow-up is
            allowed.
          </p>
          <form onSubmit={(e) => void submit(e)}>
            {error && <div className="notice error">{error}</div>}
            <label>
              Reason
              <textarea
                required
                minLength={12}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </label>
            <button className="button" type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit follow-up"}
            </button>
          </form>
        </div>
      </Page>
    </Layout>
  );
}
