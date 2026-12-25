import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { categories } from "@hawassa/demo-data";
import { useApp } from "@/context/AppContext";
import { WaterCase } from "@/types";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";
import { Empty } from "@/components/common/Empty";

export function RespondPage() {
  const { reference } = useParams();
  const {
    state,
    locale,
    t,
    isLiveApiMode,
    fetchCaseByReference,
    submitInformationResponse,
  } = useApp();
  const navigate = useNavigate();
  const cached = state.cases.find((entry) => entry.reference === reference);
  const [liveItem, setLiveItem] = useState<WaterCase | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLiveApiMode || !reference) return;
    void fetchCaseByReference(reference).then(setLiveItem).catch((cause) => {
      setError(cause instanceof Error ? cause.message : "Unable to load request.");
    });
  }, [fetchCaseByReference, isLiveApiMode, reference]);

  const item = isLiveApiMode ? liveItem ?? cached : cached;
  const requestNote = item?.timeline
    .filter(
      (entry) =>
        entry.visibility === "citizen" &&
        entry.status === "awaiting_information",
    )
    .at(-1)?.note;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!item) return;
    if (message.trim().length < 8) {
      setError("Enter at least 8 characters.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await submitInformationResponse(item.reference, message);
      navigate(`/cases/${item.reference}/sent/information`);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to send the requested information.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!item) {
    return (
      <Layout portal>
        <Page>
          <Empty
            title="Request not found"
            body={error || "Check the reference and try again."}
          />
        </Page>
      </Layout>
    );
  }

  const category = categories.find((entry) => entry.code === item.categoryCode);

  return (
    <Layout portal>
      <Page>
        <Link className="back-link" to={`/cases/${item.reference}`}>
          ← {t.back}
        </Link>
        <div className="narrow-card">
          <span className="eyebrow">Provide information</span>
          <h1>A little more detail</h1>
          <p className="case-kicker">
            {category?.name[locale] ?? item.categoryCode}
            <br />
            {item.reference}
          </p>
          <div className="notice">
            {requestNote ||
              "Please provide the requested details so the review can continue."}
          </div>
          {item.status !== "awaiting_information" && (
            <div className="notice warning">
              This request is not waiting for additional information.
            </div>
          )}
          <form onSubmit={(event) => void submit(event)}>
            {error && <div className="notice error">{error}</div>}
            <label>
              Your message
              <textarea
                required
                minLength={8}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Add the details requested by the service office"
              />
            </label>
            <p>Your response will be added to this request's citizen-visible updates.</p>
            <button
              className="button"
              type="submit"
              disabled={submitting || item.status !== "awaiting_information"}
            >
              {submitting ? "Sending..." : "Send Information"}
            </button>
          </form>
        </div>
      </Page>
    </Layout>
  );
}
