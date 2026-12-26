import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useStaff } from "@/context/StaffContext";
import { hasPermission, rolePrefix } from "@/auth/permissions";
import { PageTitle } from "@/components/common/PageTitle";
import { PanelTitle } from "@/components/common/PanelTitle";
import { formatDate } from "@/utils/format";
import { NotFoundPage } from "./NotFoundPage";

export function EscalationDetailPage() {
  const { id } = useParams();
  const { state, reviewEscalation, staffAccount } = useStaff();
  const prefix = rolePrefix(staffAccount?.roleCode);
  const firstLevel = hasPermission(staffAccount?.roleCode, "escalations.first");
  const finalReview = hasPermission(staffAccount?.roleCode, "escalations.final");
  const item = state.escalations.find((entry) => entry.id === id);
  const [response, setResponse] = useState(
    "We reviewed the case timeline and assigned the responsible service head.",
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!item) return <NotFoundPage />;

  const resolve = async () => {
    setBusy(true);
    setError("");
    try {
      await reviewEscalation(item.id, "resolve", response);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to resolve escalation");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Link className="back" to={`${prefix}/escalations`}>
        ← Escalations
      </Link>
      <PageTitle
        eyebrow="Escalation review"
        title={item.id}
        body={`Parent case ${item.caseReference}`}
      />
      <div className="detail-grid">
        <section className="panel">
          <PanelTitle title="Reason for escalation" />
          <h2>{item.reason}</h2>
          <p>
            The citizen requested branch review. Record a factual response and
            disposition below. Resolving the escalation does not close the case.
          </p>
          {error && <div className="error">{error}</div>}
          <label>
            Review response
            <textarea
              value={response}
              onChange={(e) => setResponse(e.target.value)}
            />
          </label>
          <button
            className="button"
            disabled={
              busy ||
              item.state === "resolved" ||
              (finalReview && item.state !== "referred") ||
              (firstLevel && item.state === "referred")
            }
            onClick={() => void resolve()}
          >
            {item.state === "resolved" ? "Already resolved" : "Record resolution"}
          </button>
          {firstLevel && item.state !== "resolved" && item.state !== "referred" && (
            <button
              className="button secondary"
              disabled={busy}
              onClick={() => void reviewEscalation(item.id, "refer", response)}
            >
              Refer to Branch Manager
            </button>
          )}
        </section>
        <aside className="panel">
          <PanelTitle title="Case snapshot" />
          <p>
            <Link to={`${prefix}/cases/${item.caseReference}`}>
              {item.caseReference}
            </Link>
          </p>
          <p>Submitted {formatDate(item.submittedAt)}</p>
          <p>
            State: <strong>{item.state.replace("_", " ")}</strong>
          </p>
        </aside>
      </div>
    </>
  );
}
