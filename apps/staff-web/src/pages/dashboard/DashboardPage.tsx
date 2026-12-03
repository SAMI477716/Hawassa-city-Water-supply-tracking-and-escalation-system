import { Link } from "react-router-dom";
import { useStaff } from "@/context/StaffContext";
import { PageTitle } from "@/components/common/PageTitle";
import { Stat } from "@/components/common/Stat";
import { PanelTitle } from "@/components/common/PanelTitle";
import { CaseTable } from "@/components/common/CaseTable";
import { formatDate } from "@/utils/format";

export function DashboardPage() {
  const { state, dataLoading, dataError, reloadStaffData } = useStaff();
  const overdue = state.cases.filter((item) => item.overdue).length;
  return (
    <>
      <PageTitle
        eyebrow="Dato Odahe branch"
        title="Branch dashboard"
        body="A current view of service requests, complaints, and delay follow-up."
        action={
          <Link className="button" to="/walk-ins/new">
            + Record walk-in
          </Link>
        }
      />
      <div className="banner">
        <strong>Review demo proposal</strong>
        <span>
          Workflow rules and thresholds shown here require Dato Odahe approval.
        </span>
      </div>
      {dataError && (
        <div className="error">
          {dataError}{" "}
          <button
            className="button secondary"
            type="button"
            onClick={() => void reloadStaffData()}
          >
            Retry
          </button>
        </div>
      )}
      <div className="stats">
        <Stat
          label="Open cases"
          value={
            state.cases.filter((x) => !["closed", "rejected"].includes(x.status))
              .length
          }
          tone="blue"
        />
        <Stat
          label="Awaiting review"
          value={
            state.cases.filter((x) =>
              ["submitted", "under_review"].includes(x.status),
            ).length
          }
          tone="amber"
        />
        <Stat label="Overdue" value={overdue} tone="red" />
        <Stat
          label="Escalations"
          value={state.escalations.filter((x) => x.state !== "resolved").length}
          tone="teal"
        />
      </div>
      <div className="split">
        <section className="panel">
          <PanelTitle title="Cases needing attention" link="/cases" />
          {dataLoading && !state.cases.length ? (
            <p>Loading branch cases...</p>
          ) : (
            <CaseTable cases={state.cases} />
          )}
        </section>
        <aside className="panel">
          <PanelTitle title="Branch activity" />
          {state.notifications.length ? (
            state.notifications.map((item) => (
              <div className="activity" key={item.id}>
                <i />
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.body}</p>
                  <small>{formatDate(item.createdAt)}</small>
                </div>
              </div>
            ))
          ) : (
            <p>No recent branch activity.</p>
          )}
        </aside>
      </div>
    </>
  );
}
