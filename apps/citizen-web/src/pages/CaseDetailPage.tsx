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
        {item.overdue && (
          <div className="notice warning">
            <strong>This case is beyond the proposed demo threshold.</strong>{" "}
            You can request a follow-up for branch review.
          </div>
        )}
        <div className="detail-grid">
          <article className="panel">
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
            <h2>{t.timeline}</h2>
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
          </article>
          <aside className="panel side-actions">
            <h2>What you can do</h2>
            {!["closed", "rejected"].includes(item.status) && (
              <Link
                className="button"
                to={`/cases/${item.reference}/follow-up`}
              >
                {t.followUp}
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
