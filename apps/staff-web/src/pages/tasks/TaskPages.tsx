import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useStaff } from "@/context/StaffContext";
import { PageTitle } from "@/components/common/PageTitle";
import { PanelTitle } from "@/components/common/PanelTitle";
import { Status } from "@/components/common/Status";
import { CaseTable } from "@/components/common/CaseTable";
import { categories } from "@hawassa/demo-data";
import { categoryNameFor, formatDate } from "@/utils/format";
import { rolePrefix } from "@/auth/permissions";
import {
  actOnStaffTask,
  assignStaffTask,
  listStaffDirectory,
  listStaffTasks,
} from "@/services/staffApi";
import type { StaffDirectoryPerson, TechnicalTask } from "@/types";

export function TechnicalQueuePage() {
  const { state, staffAccount } = useStaff();
  const prefix = rolePrefix(staffAccount?.roleCode);
  const rows = state.cases.filter((item) =>
    ["under_review", "assigned", "in_progress", "awaiting_information"].includes(
      item.status,
    ),
  );
  return (
    <>
      <PageTitle
        eyebrow="Technical processing"
        title="Technical queue"
        body="Cases accepted for technical work in your branch."
      />
      <section className="panel">
        <CaseTable cases={rows} basePath={`${prefix}/cases`} />
      </section>
    </>
  );
}

export function AssignTaskPage() {
  const { state, staffAccount, getAuthToken, isLiveApiMode, reloadStaffData } =
    useStaff();
  const prefix = rolePrefix(staffAccount?.roleCode);
  const navigate = useNavigate();
  const [reference, setReference] = useState(state.cases[0]?.reference ?? "");
  const [kind, setKind] = useState<"survey" | "plumbing">(() => {
    const first = state.cases[0]?.categoryCode;
    return categories.find((item) => item.code === first)?.defaultTaskKind ?? "survey";
  });
  const [assigneeId, setAssigneeId] = useState("");
  const [instructions, setInstructions] = useState("");
  const [people, setPeople] = useState<StaffDirectoryPerson[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isLiveApiMode) return;
    void (async () => {
      const token = await getAuthToken();
      if (!token) return;
      const rows = await listStaffDirectory(
        token,
        kind === "survey" ? "surveyor" : "plumber",
      );
      setPeople(rows);
      setAssigneeId(rows[0]?.id ?? "");
    })();
  }, [getAuthToken, isLiveApiMode, kind]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (!isLiveApiMode) {
        setError("Task assignment is stored in the live API.");
        return;
      }
      const token = await getAuthToken();
      if (!token) throw new Error("Sign in again.");
      await assignStaffTask(token, reference, {
        kind,
        assignedToAccountId: assigneeId,
        instructions,
      });
      await reloadStaffData();
      navigate(`${prefix}/monitor`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to assign task");
    } finally {
      setBusy(false);
    }
  };

  const eligible = state.cases.filter((item) =>
    ["under_review", "assigned", "in_progress"].includes(item.status),
  );

  return (
    <>
      <PageTitle
        eyebrow="UC-14"
        title="Assign a technical task"
        body="Assign a Surveyor, a Plumber, or both. Field completion does not close the parent case."
      />
      <form className="panel form" onSubmit={(e) => void submit(e)}>
        {error && <div className="error">{error}</div>}
        <label>
          Case
          <select
            value={reference}
            onChange={(e) => {
              const next = e.target.value;
              setReference(next);
              const code = eligible.find((item) => item.reference === next)?.categoryCode;
              const hinted = categories.find((item) => item.code === code)?.defaultTaskKind;
              if (hinted) setKind(hinted);
            }}
            required
          >
            {eligible.map((item) => (
              <option key={item.id} value={item.reference}>
                {item.reference} · {categoryNameFor(item.categoryCode)}
              </option>
            ))}
          </select>
        </label>
        <div className="form-grid">
          <label>
            Task type
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as "survey" | "plumbing")}
            >
              <option value="survey">Surveyor task</option>
              <option value="plumbing">Plumber task</option>
            </select>
          </label>
          <label>
            Assign to
            <select
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              required
            >
              {people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.displayName}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Instructions
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            required
            minLength={8}
            placeholder="Describe the site work and what to report back."
          />
        </label>
        <div className="form-actions">
          <button className="button" disabled={busy || !eligible.length}>
            {busy ? "Assigning…" : "Assign task"}
          </button>
        </div>
      </form>
    </>
  );
}

export function TaskMonitorPage({ mode }: { mode: "monitor" | "verify" | "history" }) {
  const { getAuthToken, isLiveApiMode, staffAccount } = useStaff();
  const prefix = rolePrefix(staffAccount?.roleCode);
  const [tasks, setTasks] = useState<TechnicalTask[]>([]);
  const [error, setError] = useState("");
  const field = staffAccount?.roleCode === "surveyor" || staffAccount?.roleCode === "plumber";

  const load = async () => {
    if (!isLiveApiMode) return;
    const token = await getAuthToken();
    if (!token) return;
    setTasks(await listStaffTasks(token, field || mode === "history"));
  };

  useEffect(() => {
    void load().catch((cause) =>
      setError(cause instanceof Error ? cause.message : "Unable to load tasks"),
    );
  }, [getAuthToken, isLiveApiMode, field, mode]);

  const rows = tasks.filter((task) => {
    if (mode === "verify") return task.status === "completed";
    if (mode === "history") return ["completed", "verified", "returned"].includes(task.status);
    return true;
  });

  return (
    <>
      <PageTitle
        eyebrow={mode === "verify" ? "UC-17" : "Field tasks"}
        title={
          mode === "verify"
            ? "Completion verification"
            : mode === "history"
              ? "Task history"
              : "Task monitoring"
        }
        body={
          mode === "verify"
            ? "Review survey and plumbing findings. Verification does not close the parent case."
            : "Assigned staff, latest task state, and work that needs attention."
        }
      />
      {error && <div className="error">{error}</div>}
      <section className="panel">
        <TaskTable tasks={rows} prefix={prefix} />
      </section>
    </>
  );
}

export function MyTasksPage() {
  const { getAuthToken, isLiveApiMode, staffAccount } = useStaff();
  const prefix = rolePrefix(staffAccount?.roleCode);
  const [tasks, setTasks] = useState<TechnicalTask[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!isLiveApiMode) return;
    void (async () => {
      try {
        const token = await getAuthToken();
        if (!token) return;
        setTasks(await listStaffTasks(token, true));
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to load tasks");
      }
    })();
  }, [getAuthToken, isLiveApiMode]);
  const open = tasks.filter((task) => !["verified"].includes(task.status));
  return (
    <>
      <PageTitle
        eyebrow={staffAccount?.roleCode === "plumber" ? "UC-16" : "UC-15"}
        title={staffAccount?.roleCode === "plumber" ? "My plumbing tasks" : "My survey tasks"}
        body="Only tasks assigned to your signed-in account are listed."
      />
      {error && <div className="error">{error}</div>}
      {!isLiveApiMode && (
        <div className="banner">
          <strong>Live API required</strong>
          <span>Field tasks are stored on the hosted API after assignment by the Technical Service Head.</span>
        </div>
      )}
      <section className="panel">
        <TaskTable tasks={open} prefix={prefix} />
      </section>
    </>
  );
}

export function TaskDetailPage() {
  const { id } = useParams();
  const { getAuthToken, isLiveApiMode, staffAccount } = useStaff();
  const prefix = rolePrefix(staffAccount?.roleCode);
  const [task, setTask] = useState<TechnicalTask | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const field = staffAccount?.roleCode === "surveyor" || staffAccount?.roleCode === "plumber";
  const tsh = staffAccount?.roleCode === "technical_service_head";

  const load = async () => {
    if (!isLiveApiMode || !id) return;
    const token = await getAuthToken();
    if (!token) return;
    const rows = await listStaffTasks(token, field);
    setTask(rows.find((item) => item.id === id) ?? null);
  };

  useEffect(() => {
    void load().catch((cause) =>
      setError(cause instanceof Error ? cause.message : "Unable to load task"),
    );
  }, [id, getAuthToken, isLiveApiMode, field]);

  const listPath = tsh ? `${prefix}/monitor` : `${prefix}/tasks`;

  if (!task) {
    return (
      <div className="empty">
        <p>{error || "Task not found."}</p>
        <Link to={listPath}>Back to tasks</Link>
      </div>
    );
  }

  const canAccept =
    field && (task.status === "assigned" || task.status === "returned");
  const canStart =
    field && ["assigned", "accepted", "returned"].includes(task.status);
  const canComplete =
    field && ["in_progress", "accepted", "assigned"].includes(task.status);

  const run = async (action: string) => {
    setBusy(true);
    setError("");
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Sign in again.");
      const updated = await actOnStaffTask(token, task.id, {
        action,
        note,
        findings: note,
      });
      setTask(updated);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update task");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Link className="back" to={listPath}>
        ← Tasks
      </Link>
      <PageTitle
        eyebrow={task.kind}
        title={task.reference}
        body={`${categoryNameFor(task.categoryCode)} · ${task.locationSnapshot}`}
      />
      <div className="detail-grid">
        <section className="panel">
          <PanelTitle title="Instructions" />
          <p>{task.instructions}</p>
          {task.findings && (
            <>
              <PanelTitle title="Findings" />
              <p>{task.findings}</p>
            </>
          )}
          {task.returnReason && (
            <div className="banner overdue">
              <strong>Returned for further action</strong>
              <span>{task.returnReason}</span>
            </div>
          )}
        </section>
        <aside className="panel action-card">
          <PanelTitle title="Progress" />
          <p>
            Status: <strong>{task.status.replaceAll("_", " ")}</strong>
          </p>
          <p>Assigned to {task.assignedToName ?? "field staff"}</p>
          {error && <div className="error">{error}</div>}
          <label>
            Notes / findings
            <textarea value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          {(canAccept || canStart || canComplete) && (
            <div className="action-list">
              {canAccept && (
                <button className="button secondary" disabled={busy} onClick={() => void run("accept")}>
                  Accept
                </button>
              )}
              {canStart && (
                <button className="button secondary" disabled={busy} onClick={() => void run("start")}>
                  Start work
                </button>
              )}
              {canComplete && (
                <button className="button" disabled={busy} onClick={() => void run("complete")}>
                  Submit completion
                </button>
              )}
            </div>
          )}
          {field && !canAccept && !canStart && !canComplete && (
            <small>
              This task is {task.status.replaceAll("_", " ")}. No further field
              actions are available.
            </small>
          )}
          {tsh && task.status === "completed" && (
            <div className="action-list">
              <button className="button" disabled={busy} onClick={() => void run("verify")}>
                Verify work
              </button>
              <button className="button secondary" disabled={busy} onClick={() => void run("return")}>
                Return for further action
              </button>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

function TaskTable({ tasks, prefix }: { tasks: TechnicalTask[]; prefix: string }) {
  if (!tasks.length) return <p>No tasks in this view.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Case</th>
            <th>Type</th>
            <th>Assigned to</th>
            <th>Status</th>
            <th>Updated</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id}>
              <td>
                <Link to={`${prefix}/tasks/${task.id}`}>{task.reference}</Link>
              </td>
              <td>{task.kind}</td>
              <td>{task.assignedToName ?? "—"}</td>
              <td>
                <Status
                  status={
                    task.status === "verified"
                      ? "resolved"
                      : task.status === "returned"
                        ? "awaiting_information"
                        : task.status === "completed"
                          ? "under_review"
                          : "assigned"
                  }
                />
              </td>
              <td>{formatDate(task.completedAt ?? task.createdAt)}</td>
              <td>
                <Link to={`${prefix}/tasks/${task.id}`}>Open</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
