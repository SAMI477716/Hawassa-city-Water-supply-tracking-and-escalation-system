import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { categories } from "@hawassa/demo-data";
import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";

export function CaseFormPage({
  kind,
}: {
  kind: "service_request" | "complaint";
}) {
  const { state, locale, t, submitNewCase } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const options = categories.filter((item) => item.kind === kind);
  const [categoryCode, setCategory] = useState(
    query.get("category") ?? options[0].code,
  );
  const [propertyId, setProperty] = useState(state.properties[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  useEffect(() => {
    if (!propertyId && state.properties[0]?.id) {
      setProperty(state.properties[0].id);
    }
  }, [propertyId, state.properties]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!propertyId) {
      setError("A linked household property is required before submitting.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const reference = await submitNewCase(
        {
          kind,
          categoryCode,
          propertyId,
          description,
        },
        idempotencyKey,
      );
      navigate(`/submitted/${reference}`);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Check the form and try again",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout portal>
      <Page>
        <Link className="back-link" to="/home">
          ← {t.back}
        </Link>
        <div className="form-layout">
          <div>
            <span className="eyebrow">Citizen portal</span>
            <h1>{kind === "complaint" ? t.newComplaint : t.newRequest}</h1>
            <p>Complete the form below. Required fields are marked.</p>
          </div>
          <form className="panel case-form" onSubmit={(e) => void submit(e)}>
            {error && <div className="notice error">{error}</div>}
            {!state.properties.length && (
              <div className="notice warning">
                No water-service property is linked to your household yet. A
                branch-linked property is required to submit a request.
              </div>
            )}
            <label>
              {t.selectCategory}
              <select
                value={categoryCode}
                onChange={(e) => setCategory(e.target.value)}
              >
                {options.map((item) => (
                  <option value={item.code} key={item.code}>
                    {item.name[locale]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t.selectProperty}
              <select
                value={propertyId}
                onChange={(e) => setProperty(e.target.value)}
                disabled={!state.properties.length}
              >
                {state.properties.length ? (
                  state.properties.map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.label} — {item.address}
                    </option>
                  ))
                ) : (
                  <option value="">No linked properties</option>
                )}
              </select>
            </label>
            <label>
              {t.description}
              <textarea
                required
                minLength={12}
                maxLength={1500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include the details staff need to review your request."
              />
              <small>{description.length}/1500</small>
            </label>
            <label>
              Evidence (optional)
              <input type="file" accept=".jpg,.jpeg,.png,.pdf" multiple />
              <small>JPEG, PNG, or PDF · up to 3 files · 5 MiB each</small>
            </label>
            <div className="form-actions">
              <Link className="button secondary" to="/home">
                {t.back}
              </Link>
              <button
                className="button"
                type="submit"
                disabled={submitting || !state.properties.length}
              >
                {submitting ? "Submitting..." : t.continue}
              </button>
            </div>
          </form>
        </div>
      </Page>
    </Layout>
  );
}
