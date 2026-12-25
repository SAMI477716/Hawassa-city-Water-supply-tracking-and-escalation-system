import { FormEvent, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { categories } from "@hawassa/demo-data";
import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";
import { Empty } from "@/components/common/Empty";

export function FollowUpPage() {
  const { reference } = useParams();
  const { state, locale, t, submitCaseFollowUp } = useApp();
  const navigate = useNavigate();
  const item = state.cases.find((entry) => entry.reference === reference);
  const openEscalation = state.escalations.find(
    (entry) =>
      entry.caseReference === reference && entry.state !== "resolved",
  );
  const [reason, setReason] = useState("Expected update date has passed");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState<"follow_up" | "escalate" | "">(
    "",
  );

  const category = useMemo(
    () => categories.find((entry) => entry.code === item?.categoryCode),
    [item?.categoryCode],
  );

  const submit = async (escalate: boolean) => {
    if (!reference) return;
    if (message.trim().length < 10) {
      setError("Enter a message of at least 10 characters.");
      return;
    }
    setSubmitting(escalate ? "escalate" : "follow_up");
    setError("");
    try {
      await submitCaseFollowUp(reference, { reason, message, escalate });
      navigate(
        `/cases/${reference}/sent/${escalate ? "escalation" : "follow-up"}`,
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to submit follow-up",
      );
    } finally {
      setSubmitting("");
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submit(false);
  };

  if (!item) {
    return (
      <Layout portal>
        <Page>
          <Empty
            title="Request not found"
            body="Check the reference and try again."
          />
        </Page>
      </Layout>
    );
  }

  return (
    <Layout portal>
      <Page>
        <Link className="back-link" to={`/cases/${reference}`}>
          ← {t.back}
        </Link>
        <div className="narrow-card">
          <span className="eyebrow">Follow up / Escalate</span>
          <h1>Ask for an update</h1>
          <p className="case-kicker">
            {category?.name[locale] ?? item.categoryCode}
            <br />
            {item.reference}
          </p>
          <div className="notice">
            {openEscalation
              ? "An escalation is already open for this request. You can still send a follow-up."
              : "An update was expected for this request. You can send a follow-up or ask for escalation."}
          </div>
          <form onSubmit={onSubmit}>
            {error && <div className="notice error">{error}</div>}
            <label>
              Reason
              <input
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </label>
            <label>
              Message
              <textarea
                required
                minLength={10}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Please share an update on my request…"
              />
            </label>
            <div className="notice">
              <strong>When should I escalate?</strong>
              <p>
                If the expected update date has passed and you still need help,
                request a further review. You can track the outcome here.
              </p>
            </div>
            <button
              className="button"
              type="submit"
              disabled={Boolean(submitting)}
            >
              {submitting === "follow_up" ? "Sending..." : "Send Follow-up"}
            </button>
            <button
              className="button secondary"
              type="button"
              disabled={Boolean(submitting) || Boolean(openEscalation)}
              onClick={() => void submit(true)}
            >
              {submitting === "escalate"
                ? "Requesting..."
                : "Request Escalation"}
            </button>
          </form>
        </div>
      </Page>
    </Layout>
  );
}
