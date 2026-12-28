import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { initialState } from "@hawassa/demo-data";
import { useApp } from "@/context/AppContext";
import { useCatalog } from "@/hooks/useCatalog";
import { Layout } from "@/layouts/Layout";
import { Icon } from "@/components/common/Icon";
import { Status } from "@/components/common/Status";

function Step({
  n,
  title,
  hint,
}: {
  n: string;
  title: string;
  hint: string;
}) {
  return (
    <div className="step">
      <span>{n}</span>
      <div>
        <strong>{title}</strong>
        <p>{hint}</p>
      </div>
    </div>
  );
}

export function HomePage() {
  const { locale, t, state } = useApp();
  const categories = useCatalog();
  const active =
    state.cases.find((item) => item.status === "in_progress") ??
    initialState.cases.find((item) => item.status === "in_progress")!;
  return (
    <Layout>
      <section className="hero landing-hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">{t.heroEyebrow}</span>
            <h1>{t.heroTitle}</h1>
            <p>{t.heroBody}</p>
            <div className="actions">
              <Link className="button" to="/requests/new">
                {t.apply}
              </Link>
              <Link className="button secondary" to="/complaints/new">
                {t.complaint}
              </Link>
            </div>
            <div className="trust-row">
              <span>
                <Check size={16} strokeWidth={2.2} /> {t.easyApply}
              </span>
              <span>
                <Check size={16} strokeWidth={2.2} /> {t.trackEveryStep}
              </span>
            </div>
          </div>
          <div className="case-preview">
            <span className="eyebrow">{t.previewEyebrow}</span>
            <div className="preview-title">
              <strong>
                {
                  categories.find((x) => x.code === active.categoryCode)?.name[
                    locale
                  ]
                }
              </strong>
              <Status status={active.status} />
            </div>
            {active.timeline.slice(-3).map((item, index) => (
              <div className="mini-step" key={item.id}>
                <span>{index + 1}</span>
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.note}</small>
                </div>
              </div>
            ))}
            <Link to={`/cases/${active.reference}`}>{t.openUpdate}</Link>
          </div>
        </div>
      </section>
      {(["water", "sewerage"] as const).map((domain) => (
        <section
          id={domain === "water" ? "services" : "sewerage"}
          className={`section container${domain === "water" ? " landing-services" : ""}`}
          key={domain}
        >
          <div className="section-heading">
            <div>
              <h2>
                {domain === "water" ? t.services : t.sewerageServices}
              </h2>
              <p>{t.servicesSub}</p>
            </div>
            <span className="eyebrow">
              {domain === "water" ? t.waterLabel : t.sewerageLabel}
            </span>
          </div>
          <div className="service-grid">
            {categories
              .filter(
                (item) =>
                  item.kind === "service_request" &&
                  (item.domain ?? "water") === domain &&
                  item.active !== false,
              )
              .map((item) => (
                <Link
                  className="service-card"
                  to={`/requests/new?category=${item.code}`}
                  key={item.code}
                >
                  <Icon name={item.icon} />
                  <h3>{item.name[locale]}</h3>
                  <p>{item.description[locale]}</p>
                  <span>{t.applyNow}</span>
                </Link>
              ))}
          </div>
        </section>
      ))}
      <section className="steps-section">
        <div className="container">
          <h2>{t.steps}</h2>
          <div className="steps">
            <Step n="01" title={t.account} hint={t.stepHint} />
            <Step n="02" title={t.describe} hint={t.stepHint} />
            <Step n="03" title={t.progress} hint={t.stepHint} />
          </div>
        </div>
      </section>
      <section className="container support-banner">
        <div>
          <strong>{t.supportTitle}</strong>
          <p>{t.supportBody}</p>
        </div>
        <span>{t.supportHours}</span>
      </section>
    </Layout>
  );
}