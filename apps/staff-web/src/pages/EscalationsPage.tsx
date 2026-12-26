import { useState } from "react";
import { Link } from "react-router-dom";
import { useStaff } from "@/context/StaffContext";
import { hasPermission, rolePrefix } from "@/auth/permissions";
import { PageTitle } from "@/components/common/PageTitle";
import { Stat } from "@/components/common/Stat";
import { Status } from "@/components/common/Status";

export function EscalationsPage() {
  const { state, reviewEscalation, staffAccount } = useStaff();
  const prefix = rolePrefix(staffAccount?.roleCode);
  const firstLevel = hasPermission(staffAccount?.roleCode, "escalations.first");
  const finalReview = hasPermission(staffAccount?.roleCode, "escalations.final");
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
        eyebrow={finalReview ? "UC-19 final review" : "UC-13 first-level review"}
        title={finalReview ? "Final escalation review" : "First-level escalations"}
        body={
          finalReview
            ? "Review escalations referred by Customer Service Head. Resolving an escalation does not close the parent case."
            : "Acknowledge, resolve at Customer Service Head level, or refer to the Branch Manager."
        }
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
                    <Link to={`${prefix}/escalations/${item.id}`}>{item.id}</Link>
                  </td>
                  <td>
                    <Link to={`${prefix}/cases/${item.caseReference}`}>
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
                      {firstLevel && <option value="under_review">Acknowledge</option>}
                      {firstLevel && <option value="referred">Refer to Branch Manager</option>}
                      {firstLevel && <option value="resolved">Resolve</option>}
                      {finalReview && item.state === "referred" && (
                        <>
                          <option value="referred" disabled>
                            Referred
                          </option>
                          <option value="resolved">Resolve</option>
                        </>
                      )}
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
