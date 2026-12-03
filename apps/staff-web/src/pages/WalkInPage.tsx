import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { categories, createCase } from "@hawassa/demo-data";
import { useStaff } from "@/context/StaffContext";
import { PageTitle } from "@/components/common/PageTitle";

export function WalkInPage() {
  const { state, setState } = useStaff();
  const navigate = useNavigate();
  const [kind, setKind] = useState<"service_request" | "complaint">(
    "service_request",
  );
  const [categoryCode, setCategory] = useState("new_connection");
  const [propertyId, setProperty] = useState(state.properties[0].id);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    try {
      const next = createCase(state, {
        kind,
        categoryCode,
        propertyId,
        description,
      });
      setState(next);
      navigate(`/cases/${next.cases[0].reference}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Invalid form");
    }
  };

  const options = categories.filter((item) => item.kind === kind);

  return (
    <>
      <PageTitle
        eyebrow="Customer service"
        title="Record a walk-in case"
        body="Capture a request for a citizen and retain the staff actor in the audit trail."
      />
      <form className="panel form" onSubmit={submit}>
        {error && <div className="error">{error}</div>}
        <div className="form-grid">
          <label>
            Case kind
            <select
              value={kind}
              onChange={(e) => {
                const value = e.target.value as typeof kind;
                setKind(value);
                setCategory(categories.find((x) => x.kind === value)!.code);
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
            <input value="Walk-in · entered by Bekele Tesfaye" readOnly />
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
          <Link className="button secondary" to="/cases">
            Cancel
          </Link>
          <button className="button" type="submit">
            Create case
          </button>
        </div>
      </form>
    </>
  );
}
