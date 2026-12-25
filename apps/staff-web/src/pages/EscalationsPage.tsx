import { useState } from "react";
import { Link } from "react-router-dom";
import { useStaff } from "@/context/StaffContext";
import { PageTitle } from "@/components/common/PageTitle";
import { Stat } from "@/components/common/Stat";
import { Status } from "@/components/common/Status";

export function EscalationsPage() {
  const { state, reviewEscalation } = useStaff();
  const [error, setError] = useState("");
  const update = async (
    id: string,
    value: "under_review" | "referred" | "resolved",
  ) => {
    setError("");
    try {
      const action =
        value === "under_review"
          ? "acknowledge"
          : value === "referred"
            ? "refer"
            : "resolve";
      await reviewEscalation(
        id,
        action,
        action === "resolve"
          ? "Escalation reviewed and resolved by branch staff."
          : undefined,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update escalation");
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="Branch oversight"
        title="Escalation management"
        body="Review citizen concerns and record an accountable response."
      />
      {error && <div className="error">{error}</div>}
      <div className="stats">
        <Stat
          label="All escalations"
          value={state.escalations.length}
          tone="blue"
        />
        <Stat
          label="Pending review"
          value={
            state.escalations.filter((x) => x.state === "pending_review").length
          }
          tone="amber"
        />
        <Stat
          label="Under review"
          value={
            state.escalations.filter((x) => x.state === "under_review").length
          }
          tone="teal"
        />
        <Stat
          label="Resolved"
          value={state.escalations.filter((x) => x.state === "resolved").length}
          tone="green"
        />
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Parent case</th>
                <th>Reason</th>
                <th>State</th>
                <th>Reviewer</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {state.escalations.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link to={`/escalations/${item.id}`}>{item.id}</Link>
                  </td>
                  <td>
                    <Link to={`/cases/${item.caseReference}`}>
                      {item.caseReference}
                    </Link>
                  </td>
                  <td>{item.reason}</td>
                  <td>
                    <Status
                      status={
                        item.state === "pending_review"
                          ? "submitted"
                          : item.state === "under_review"
                            ? "under_review"
                            : item.state === "resolved"
                              ? "resolved"
                              : "assigned"
                      }
                    />
                  </td>
                  <td>{item.reviewer ?? "Unassigned"}</td>
                  <td>
                    <select
                      aria-label={`Action ${item.id}`}
                      value={item.state}
                      onChange={(e) =>
                        void update(
                          item.id,
                          e.target.value as
                            | "under_review"
                            | "referred"
                            | "resolved",
                        )
                      }
                    >
                      <option value="pending_review" disabled>
                        Pending review
                      </option>
                      <option value="under_review">Acknowledge</option>
                      <option value="referred">Refer</option>
                      <option value="resolved">Resolve</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
