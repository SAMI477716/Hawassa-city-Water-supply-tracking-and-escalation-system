import { Link, useParams } from "react-router-dom";
import { useStaff } from "@/context/StaffContext";
import { PageTitle } from "@/components/common/PageTitle";
import { PanelTitle } from "@/components/common/PanelTitle";
import { formatDate } from "@/utils/format";
import { NotFoundPage } from "./NotFoundPage";

export function EscalationDetailPage() {
  const { id } = useParams();
  const { state, setState } = useStaff();
  const item = state.escalations.find((entry) => entry.id === id);
  if (!item) return <NotFoundPage />;
  return (
    <>
      <Link className="back" to="/escalations">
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
            disposition below.
          </p>
          <label>
            Review response
            <textarea defaultValue="We reviewed the case timeline and assigned the responsible service head." />
          </label>
          <button
            className="button"
            onClick={() =>
              setState({
                ...state,
                escalations: state.escalations.map((x) =>
                  x.id === id
                    ? { ...x, state: "resolved", reviewer: "Bekele Tesfaye" }
                    : x,
                ),
              })
            }
          >
            Record resolution
          </button>
        </section>
        <aside className="panel">
          <PanelTitle title="Case snapshot" />
          <p>
            <Link to={`/cases/${item.caseReference}`}>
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
