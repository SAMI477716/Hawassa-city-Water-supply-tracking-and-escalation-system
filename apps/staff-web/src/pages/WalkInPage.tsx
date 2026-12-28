import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { categories as demoCategories } from "@hawassa/demo-data";
import { useStaff } from "@/context/StaffContext";
import { rolePrefix } from "@/auth/permissions";
import { PageTitle } from "@/components/common/PageTitle";
import { listCatalogCategories } from "@/services/staffApi";

export function WalkInPage() {
  const { state, createWalkIn, staffAccount, isLiveApiMode, getAuthToken } = useStaff();
  const navigate = useNavigate();
  const [kind, setKind] = useState<"service_request" | "complaint">(
    "service_request",
  );
  const [categoryCode, setCategory] = useState("new_connection");
  const [propertyId, setProperty] = useState(state.properties[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [catalog, setCatalog] = useState(demoCategories);

  useEffect(() => {
    if (!propertyId && state.properties[0]?.id) {
      setProperty(state.properties[0].id);
    }
  }, [propertyId, state.properties]);

  useEffect(() => {
    if (!isLiveApiMode) {
      setCatalog(demoCategories);
      return;
    }
    void (async () => {
      try {
        const token = await getAuthToken();
        const rows = await listCatalogCategories(token);
        setCatalog(
          rows
            .filter((row) => row.isActive)
            .map((row) => ({
              code: row.code,
              kind: row.kind,
              domain: row.domain === "sewerage" ? "sewerage" : "water",
              icon: row.icon,
              name: row.name,
              description: row.description,
              defaultTaskKind:
                row.defaultTaskKind === "plumbing" || row.defaultTaskKind === "survey"
                  ? row.defaultTaskKind
                  : undefined,
            })),
        );
      } catch {
        setCatalog(demoCategories);
      }
    })();
  }, [isLiveApiMode, getAuthToken]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!propertyId) {
      setError("A branch property is required before recording a walk-in.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const reference = await createWalkIn({
        kind,
        categoryCode,
        propertyId,
        description,
      });
      navigate(`${rolePrefix(staffAccount?.roleCode)}/cases/${reference}`);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not register the walk-in. Check the category, customer details, and description, then try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const options = catalog.filter((item) => item.kind === kind);

  useEffect(() => {
    const next = catalog.filter((item) => item.kind === kind);
    if (next.length && !next.some((item) => item.code === categoryCode)) {
      setCategory(next[0].code);
    }
  }, [catalog, kind, categoryCode]);

  return (
    <>
      <PageTitle
        eyebrow="Customer service"
        title="Record a walk-in case"
        body="Capture a request for a citizen and retain the staff actor in the audit trail."
      />
      <form className="panel form" onSubmit={(e) => void submit(e)}>
        {error && <div className="error">{error}</div>}
        <div className="form-grid">
          <label>
            Case kind
            <select
              value={kind}
              onChange={(e) => {
                const value = e.target.value as typeof kind;
                setKind(value);
                setCategory(
                  catalog.find((x) => x.kind === value)?.code ?? "new_connection",
                );
              }}
            >
              <option value="service_request">Service request</option>
              <option value="complaint">Complaint</option>
            </select>
          </label>
          <label>
            Category
            <select
              value={categoryCode}
              onChange={(e) => setCategory(e.target.value)}
            >
              {options.map((item) => (
                <option value={item.code} key={item.code}>
                  {item.name.en}
                </option>
              ))}
            </select>
          </label>
          <label>
            Household / property
            <select
              value={propertyId}
              onChange={(e) => setProperty(e.target.value)}
            >
              {state.properties.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.label} — {item.address}
                </option>
              ))}
            </select>
          </label>
          <label>
            Source
            <input
              value={`Walk-in · entered by ${staffAccount?.displayName ?? "staff"}`}
              readOnly
            />
          </label>
        </div>
        <label>
          Description
          <textarea
            minLength={12}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <div className="form-actions">
          <Link className="button secondary" to={`${rolePrefix(staffAccount?.roleCode)}/cases`}>
            Cancel
          </Link>
          <button className="button" type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create case"}
          </button>
        </div>
      </form>
    </>
  );
}
