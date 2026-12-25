import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { categories } from "@hawassa/demo-data";
import { useApp } from "@/context/AppContext";
import { WaterCase } from "@/types";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";
import { Empty } from "@/components/common/Empty";
import { Status } from "@/components/common/Status";
import { formatDate } from "@/utils/format";

export function CaseDetailPage() {
  const { reference } = useParams();
  const { state, locale, t, isLiveApiMode, fetchCaseByReference } = useApp();
  const cached = state.cases.find((entry) => entry.reference === reference);
  const [liveItem, setLiveItem] = useState<WaterCase | null>(null);
  const [loading, setLoading] = useState(isLiveApiMode);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLiveApiMode || !reference) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    void (async () => {
      try {
        const detail = await fetchCaseByReference(reference);
        if (active) {
          setLiveItem(detail);
        }
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : "Unable to load request.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [isLiveApiMode, reference, fetchCaseByReference]);

  const item = isLiveApiMode ? liveItem ?? cached : cached;
  const openEscalation = state.escalations.find(
    (entry) =>
      entry.caseReference === item?.reference && entry.state !== "resolved",
  );

  if (loading && !item) {
    return (
      <Layout portal>
        <Page>
          <p>Loading request details...</p>
        </Page>
      </Layout>
    );
  }

  if (!item)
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
  const category = categories.find(
    (entry) => entry.code === item.categoryCode,
  )!;
  const latestUpdate = item.timeline
    .filter((entry) => entry.visibility === "citizen")
    .at(-1);
  return (
    <Layout portal>
      <Page>
        <Link className="back-link" to="/cases">
          ← {t.back}
        </Link>
        <div className="detail-heading">
          <div>
            <span className="eyebrow">{item.kind.replace("_", " ")}</span>
            <h1>{item.reference}</h1>
            <p>
              {category.name[locale]} · {item.propertyLabel}
            </p>
          </div>
          <Status status={item.status} />
        </div>
        {item.status === "awaiting_information" && (
          <div className="notice warning action-banner">
            <div>
              <strong>Your action is needed</strong>
              <p>
                {latestUpdate?.note ||
                  "Please provide the requested details so the review can continue."}
              </p>
            </div>
            <Link className="button" to={`/cases/${item.reference}/respond`}>
              Provide information
            </Link>
          </div>
        )}
        {openEscalation && (
          <div className="notice warning">
            <strong>Branch review in progress</strong>
            <p>
              Escalation {openEscalation.id} is {openEscalation.state.replace("_", " ")}.
              The original request stays open.
            </p>
          </div>
        )}
        <div className="detail-grid">
          <article className="panel">
            <h2>Your request progress</h2>
            <p>Updates shared with you, from submission to resolution.</p>
            <ol className="timeline">
              {item.timeline
                .filter((x) => x.visibility === "citizen")
                .map((entry) => (
                  <li key={entry.id}>
                    <span />
                    <div>
                      <strong>{entry.title}</strong>
                      <p>{entry.note}</p>
                      <small>{formatDate(entry.at)}</small>
                    </div>
                  </li>
                ))}
            </ol>
            <h2>{t.details}</h2>
            <dl className="detail-list">
              <div>
                <dt>Category</dt>
                <dd>{category.name[locale]}</dd>
              </div>
              <div>
                <dt>{t.property}</dt>
                <dd>{item.propertyLabel}</dd>
              </div>
              <div>
                <dt>{t.submitted}</dt>
                <dd>{formatDate(item.submittedAt)}</dd>
              </div>
              <div>
                <dt>Description</dt>
                <dd>{item.description}</dd>
              </div>
            </dl>
          </article>
          <aside className="panel side-actions">
            <h2>Have a question?</h2>
            <p>
              Send a follow-up about this request if you need clarification.
            </p>
            {error && <div className="notice error">{error}</div>}
            {item.status === "awaiting_information" && (
              <Link
                className="button"
                to={`/cases/${item.reference}/respond`}
              >
                Provide information
              </Link>
            )}
            {!["closed", "rejected"].includes(item.status) && (
              <Link
                className="button"
                to={`/cases/${item.reference}/follow-up`}
              >
                Follow up / Escalate
              </Link>
            )}
            <Link className="button secondary" to="/notifications">
              View notifications
            </Link>
            <div className="notice">
              <strong>Reference</strong>
              <code>{item.reference}</code>
            </div>
          </aside>
        </div>
      </Page>
    </Layout>
  );
}
