import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useStaff } from "@/context/StaffContext";
import { PageTitle } from "@/components/common/PageTitle";
import { Stat } from "@/components/common/Stat";
import { PanelTitle } from "@/components/common/PanelTitle";
import { CaseTable } from "@/components/common/CaseTable";
import { formatDate } from "@/utils/format";
import { rolePrefix } from "@/auth/permissions";

function DashboardFrame({
  eyebrow,
  title,
  body,
  action,
  stats,
  tableTitle,
  tableLink,
  cases,
}: {
  eyebrow: string;
  title: string;
  body: string;
  action?: ReactNode;
  stats: Array<{ label: string; value: number; tone?: "blue" | "amber" | "red" | "teal" | "green" }>;
  tableTitle: string;
  tableLink?: string;
  cases: ReturnType<typeof useStaff>["state"]["cases"];
}) {
  const { dataLoading, dataError, reloadStaffData, state, staffAccount } = useStaff();
  const prefix = rolePrefix(staffAccount?.roleCode);
  return (
    <>
      <PageTitle eyebrow={eyebrow} title={title} body={body} action={action} />
      {dataError && (
        <div className="error">
          {dataError}{" "}
          <button className="button secondary" type="button" onClick={() => void reloadStaffData()}>
            Retry
          </button>
        </div>
      )}
      <div className="stats">
        {stats.map((item) => (
          <Stat key={item.label} label={item.label} value={item.value} tone={item.tone ?? "blue"} />
        ))}
      </div>
      <div className="split">
        <section className="panel">
          <PanelTitle title={tableTitle} link={tableLink} />
          {dataLoading && !cases.length ? <p>Loading...</p> : <CaseTable cases={cases} basePath={`${prefix}/cases`} />}
        </section>
        <aside className="panel">
          <PanelTitle title="Recent activity" />
          {state.notifications.length ? (
            state.notifications.slice(0, 8).map((item) => (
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
            <p>No recent activity.</p>
          )}
        </aside>
      </div>
    </>
  );
}

export function CshDashboard() {
  const { state, staffAccount } = useStaff();
  const prefix = rolePrefix(staffAccount?.roleCode);
  const open = state.cases.filter((x) => !["closed", "rejected"].includes(x.status));
  return (
    <DashboardFrame
      eyebrow={staffAccount?.branchName ?? "Branch intake"}
      title="Customer service dashboard"
      body="New submissions, review work, information requests, and first-level escalations."
      action={
        <Link className="button" to={`${prefix}/walk-ins/new`}>
          + Record walk-in
        </Link>
      }
      stats={[
        { label: "New submissions", value: state.cases.filter((x) => x.status === "submitted").length, tone: "blue" },
        { label: "Awaiting review", value: state.cases.filter((x) => ["submitted", "under_review"].includes(x.status)).length, tone: "amber" },
        { label: "Awaiting information", value: state.cases.filter((x) => x.status === "awaiting_information").length, tone: "red" },
        { label: "Open escalations", value: state.escalations.filter((x) => x.state !== "resolved").length, tone: "teal" },
      ]}
      tableTitle="Cases needing attention"
      tableLink={`${prefix}/cases`}
      cases={open.slice(0, 8)}
    />
  );
}

export function TshDashboard() {
  const { state, staffAccount } = useStaff();
  const prefix = rolePrefix(staffAccount?.roleCode);
  const technical = state.cases.filter((x) =>
    ["under_review", "assigned", "in_progress", "awaiting_information"].includes(x.status),
  );
  return (
    <DashboardFrame
      eyebrow="Technical workload"
      title="Technical service dashboard"
      body="Assign survey and plumbing work, monitor field tasks, and verify completion. Verifying a task does not close the case."
      action={
        <Link className="button" to={`${prefix}/assign`}>
          Assign a task
        </Link>
      }
      stats={[
        { label: "Technical queue", value: technical.length, tone: "blue" },
        { label: "Assigned", value: state.cases.filter((x) => x.status === "assigned").length, tone: "amber" },
        { label: "In progress", value: state.cases.filter((x) => x.status === "in_progress").length, tone: "teal" },
        { label: "Open cases", value: state.cases.filter((x) => !["closed", "rejected"].includes(x.status)).length, tone: "green" },
      ]}
      tableTitle="Cases in technical processing"
      tableLink={`${prefix}/queue`}
      cases={technical}
    />
  );
}

export function FieldDashboard({ kind }: { kind: "survey" | "plumbing" }) {
  const { state, staffAccount } = useStaff();
  const prefix = rolePrefix(staffAccount?.roleCode);
  const mine = state.cases.filter((x) => x.assignedTo === staffAccount?.displayName || x.status === "assigned" || x.status === "in_progress");
  return (
    <DashboardFrame
      eyebrow={kind === "survey" ? "Survey workspace" : "Plumbing workspace"}
      title={kind === "survey" ? "Surveyor dashboard" : "Plumber dashboard"}
      body="Work only the tasks assigned to you. Submit findings to the Technical Service Head for verification."
      action={
        <Link className="button" to={`${prefix}/tasks`}>
          Open my tasks
        </Link>
      }
      stats={[
        { label: "Assigned to me", value: mine.length, tone: "blue" },
        { label: "In progress", value: mine.filter((x) => x.status === "in_progress").length, tone: "teal" },
        { label: "Awaiting information", value: state.cases.filter((x) => x.status === "awaiting_information").length, tone: "amber" },
        { label: "Notifications", value: state.notifications.filter((x) => !x.read).length, tone: "red" },
      ]}
      tableTitle="Assigned work"
      tableLink={`${prefix}/tasks`}
      cases={mine}
    />
  );
}

export function BranchManagerDashboard() {
  const { state, staffAccount } = useStaff();
  const prefix = rolePrefix(staffAccount?.roleCode);
  const open = state.cases.filter((x) => !["closed", "rejected"].includes(x.status));
  return (
    <DashboardFrame
      eyebrow={staffAccount?.branchName ?? "Branch oversight"}
      title="Branch manager dashboard"
      body="Monitor branch cases, review escalations referred by Customer Service Head, and export branch reports. Resolving an escalation does not close the parent case."
      action={
        <Link className="button" to={`${prefix}/reports`}>
          Open reports
        </Link>
      }
      stats={[
        { label: "Open cases", value: open.length, tone: "blue" },
        { label: "In progress", value: state.cases.filter((x) => ["assigned", "in_progress"].includes(x.status)).length, tone: "teal" },
        { label: "Referred escalations", value: state.escalations.filter((x) => x.state === "referred").length, tone: "amber" },
        { label: "Resolved", value: state.cases.filter((x) => ["resolved", "closed"].includes(x.status)).length, tone: "green" },
      ]}
      tableTitle="Branch cases"
      tableLink={`${prefix}/cases`}
      cases={open}
    />
  );
}

export function SystemAdminDashboard() {
  const prefix = rolePrefix("system_admin");
  return (
    <>
      <PageTitle
        eyebrow="System configuration"
        title="System administrator dashboard"
        body="Manage staff accounts and roles, branch records, versioned delay rules, and administrative audit events."
      />
      <div className="stats">
        <Stat label="Staff accounts" value="Roles" tone="blue" />
        <Stat label="Branches" value={6} tone="teal" />
        <Stat label="Delay rules" value="Versioned" tone="amber" />
        <Stat label="Audit" value="Active" tone="green" />
      </div>
      <section className="panel">
        <PanelTitle title="Administration" />
        <p>Use the sidebar to maintain staff access. Operational case review stays with branch roles.</p>
        <p>
          <Link to={`${prefix}/accounts`}>Staff accounts & roles</Link>
          {" · "}
          <Link to={`${prefix}/branches`}>Branch management</Link>
          {" · "}
          <Link to={`${prefix}/categories`}>Service categories</Link>
          {" · "}
          <Link to={`${prefix}/delay-rules`}>Delay rules</Link>
          {" · "}
          <Link to={`${prefix}/audit`}>Audit / system activity</Link>
        </p>
      </section>
    </>
  );
}
