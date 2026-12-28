import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { transitionCase } from "@hawassa/demo-data";
import { useStaff } from "@/context/StaffContext";
import { WaterCase } from "@/types";
import { Status } from "@/components/common/Status";
import { PanelTitle } from "@/components/common/PanelTitle";
import { actionTarget, categoryNameFor, formatDate } from "@/utils/format";
import {
  ACTION_COPY,
  actionGroups,
  actionLabel,
  noteForAction,
  successForAction,
  technicianRoleForCase,
  tshAssignMessage,
  validateActionNote,
} from "@/utils/staffActions";
import {
  caseActionsFor,
  hasPermission,
  rolePrefix,
} from "@/auth/permissions";
import { NotFoundPage } from "./NotFoundPage";

export function CaseDetailPage() {
  const { reference } = useParams();
  const {
    state,
    isLiveApiMode,
    fetchStaffCaseByReference,
    actOnCase,
    editCaseActivity,
    staffAccount,
  } = useStaff();
  const cached = state.cases.find((entry) => entry.reference === reference);
  const [liveItem, setLiveItem] = useState<WaterCase | null>(null);
  const [loading, setLoading] = useState(isLiveApiMode);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<{
    title: string;
    body: string;
    quote: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNote, setEditNote] = useState("");

  useEffect(() => {
    if (!isLiveApiMode || !reference) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    void (async () => {
      try {
        const detail = await fetchStaffCaseByReference(reference);
        if (active) setLiveItem(detail);
      } catch (cause) {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Failed to load case");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [isLiveApiMode, reference, fetchStaffCaseByReference]);

  const item = isLiveApiMode ? liveItem ?? cached : cached;

  if (loading && !item) {
    return (
      <div className="empty">
        <p>Loading case details...</p>
      </div>
    );
  }

  if (!item) return <NotFoundPage />;

  const prefix = rolePrefix(staffAccount?.roleCode);
  const backTo =
    hasPermission(staffAccount?.roleCode, "cases.view") ||
    hasPermission(staffAccount?.roleCode, "cases.monitor")
      ? `${prefix}/cases`
      : hasPermission(staffAccount?.roleCode, "technical.queue")
        ? `${prefix}/queue`
        : hasPermission(staffAccount?.roleCode, "tasks.survey") ||
            hasPermission(staffAccount?.roleCode, "tasks.plumbing")
          ? `${prefix}/tasks`
          : `${prefix}/dashboard`;
  const allowed = caseActionsFor(staffAccount?.roleCode);
  const available = Object.entries(actionTarget)
    .filter(([action, target]) => {
      if (!allowed.includes(action)) return false;
      try {
        transitionCase(
          item,
          target,
          "A sufficiently clear citizen-visible explanation.",
        );
        return true;
      } catch {
        return false;
      }
    })
    .map(([action]) => action);
  const extraActions = [
    hasPermission(staffAccount?.roleCode, "cases.review") &&
    ["under_review", "assigned", "in_progress"].includes(item.status)
      ? "request_information"
      : "",
    allowed.includes("publish_update") &&
    !["closed", "rejected"].includes(item.status)
      ? "publish_update"
      : "",
  ].filter((action) => action && !available.includes(action));
  const actionKeys = [...available, ...extraActions];
  const groups = actionGroups(actionKeys);
  const canAssign = hasPermission(staffAccount?.roleCode, "technical.assign");
  const canEditNotes =
    hasPermission(staffAccount?.roleCode, "cases.review") ||
    hasPermission(staffAccount?.roleCode, "cases.monitor") ||
    hasPermission(staffAccount?.roleCode, "technical.queue");
  const closed = ["closed", "rejected"].includes(item.status);
  const technician = technicianRoleForCase(item, state.cases);
  const nextAssign = tshAssignMessage(technician);

  const runAction = async (action: string) => {
    const prepared = noteForAction(action, note);
    const invalid = validateActionNote(action, note);
    if (invalid) {
      setError(invalid);
      setFeedback(null);
      return;
    }
    setBusy(true);
    setBusyAction(action);
    setError("");
    try {
      const updated = await actOnCase(
        item,
        action as Parameters<typeof actOnCase>[1],
        prepared,
      );
      if (isLiveApiMode) setLiveItem(updated);
      setNote("");
      setFeedback(successForAction(action, prepared, updated.status, technician));
    } catch (cause) {
      setFeedback(null);
      setError(cause instanceof Error ? cause.message : "Action failed");
    } finally {
      setBusy(false);
      setBusyAction(null);
    }
  };

  const saveEdit = async (activityId: string) => {
    setBusy(true);
    setError("");
    try {
      const updated = await editCaseActivity(item, activityId, editNote);
      if (isLiveApiMode) setLiveItem(updated);
      setEditingId(null);
      setFeedback({
        title: "You corrected a posted message",
        body: "The citizen-visible timeline now shows the updated text.",
        quote: editNote.trim(),
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save the correction");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Link className="back" to={backTo}>
        ← Back
      </Link>
      <div className="case-title">
        <div>
          <span className="eyebrow">{item.kind.replace("_", " ")}</span>
          <h1>{item.reference}</h1>
          <p>
            {categoryNameFor(item.categoryCode)} · submitted{" "}
            {formatDate(item.submittedAt)}
          </p>
        </div>
        <Status status={item.status} />
      </div>
      {item.overdue && (
        <div className="banner overdue">
          <strong>Overdue under demo rule</strong>
          <span>The configured review threshold has elapsed.</span>
        </div>
      )}
      <div className="detail-grid">
        <div>
          <section className="panel">
            <PanelTitle title="Request overview" />
            <dl>
              <div>
                <dt>Service type</dt>
                <dd>{categoryNameFor(item.categoryCode)}</dd>
              </div>
              <div>
                <dt>Branch</dt>
                <dd>
                  {item.branchCode}
                  {staffAccount?.branchName ? ` · ${staffAccount.branchName}` : ""}
                </dd>
              </div>
              <div>
                <dt>Property</dt>
                <dd>{item.propertyLabel}</dd>
              </div>
              {item.relatedRequestReference && (
                <div>
                  <dt>Related request</dt>
                  <dd>{item.relatedRequestReference}</dd>
                </div>
              )}
              <div>
                <dt>Description</dt>
                <dd>{item.description}</dd>
              </div>
              {!!item.attachments?.length && (
                <div>
                  <dt>Evidence</dt>
                  <dd>
                    {item.attachments.map((file) => (
                      <div key={file.id}>{file.fileName}</div>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </section>
          <section className="panel">
            <PanelTitle title="Status & progress timeline" />
            <ol className="timeline">
              {item.timeline.map((entry) => {
                const editable =
                  canEditNotes &&
                  entry.type !== "submitted" &&
                  entry.status !== "submitted" &&
                  (entry.type === "status" ||
                    entry.type === "progress" ||
                    !entry.type);
                return (
                  <li key={entry.id}>
                    <i />
                    <div>
                      <strong>{entry.title}</strong>
                      {editingId === entry.id ? (
                        <div className="timeline-edit">
                          <textarea
                            value={editNote}
                            onChange={(event) => setEditNote(event.target.value)}
                            rows={3}
                          />
                          <div className="timeline-edit-actions">
                            <button
                              className="button"
                              type="button"
                              disabled={busy}
                              onClick={() => void saveEdit(entry.id)}
                            >
                              Save correction
                            </button>
                            <button
                              className="button secondary"
                              type="button"
                              disabled={busy}
                              onClick={() => setEditingId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p>{entry.note}</p>
                          <small>
                            {formatDate(entry.at)} · {entry.visibility}
                            {editable && (
                              <>
                                {" "}
                                ·{" "}
                                <button
                                  className="text-btn"
                                  type="button"
                                  onClick={() => {
                                    setEditingId(entry.id);
                                    setEditNote(entry.note);
                                    setError("");
                                  }}
                                >
                                  Edit message
                                </button>
                              </>
                            )}
                          </small>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
        <aside>
          <section className="panel action-card">
            <PanelTitle title="Staff actions" />
            <p className="action-lead">
              Write the citizen-visible message, then choose an action. Accept,
              resolve, close, and record progress can use a suggested message
              if you leave the box empty. Status cannot be undone — take the
              next correct action, or edit a posted message on the timeline.
            </p>
            {feedback && (
              <div className="banner success" role="status" aria-live="polite">
                <div>
                  <strong>{feedback.title}</strong>
                  <span>{feedback.body}</span>
                  <blockquote>{feedback.quote}</blockquote>
                </div>
              </div>
            )}
            {error && <div className="error">{error}</div>}
            {!closed && (
              <label>
                Message the citizen will see
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Example: We accepted your request. The branch is reviewing the details."
                />
              </label>
            )}
            {groups.map((group) => (
              <div className="action-group" key={group.key}>
                <span>{group.label}</span>
                <div className="action-list">
                  {group.actions.map((action) => {
                    const copy = ACTION_COPY[action];
                    const tone = copy?.tone ?? "primary";
                    return (
                      <button
                        className={`button${tone === "secondary" ? " secondary" : ""}${tone === "danger" ? " danger" : ""}`}
                        key={action}
                        type="button"
                        disabled={busy}
                        title={copy?.hint}
                        onClick={() => void runAction(action)}
                      >
                        {busyAction === action ? "Saving…" : actionLabel(action)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {canAssign && !closed && (
              <Link className="button secondary assign-link" to={`${prefix}/assign`}>
                Open task assignment
              </Link>
            )}
            {!actionKeys.length && !canAssign && (
              <p>No further actions are available on this case.</p>
            )}
          </section>
          <section className="panel">
            <PanelTitle title="Field assignment" />
            {item.assignedTo ? (
              <>
                <p>
                  <strong>{item.assignedTo}</strong>
                </p>
                <p>
                  Assigned for survey or plumbing work. Customer Service does
                  not pick the officer here — Technical Service Head does that
                  from Task assignment.
                </p>
              </>
            ) : item.status === "submitted" ? (
              <>
                <p>
                  <strong>No field officer assigned yet</strong>
                </p>
                <p>
                  After you accept this request, {nextAssign} Customer Service
                  does not assign the {technician}.
                </p>
              </>
            ) : (
              <>
                <p>
                  <strong>{nextAssign}</strong>
                </p>
                <p>
                  Customer Service does not assign the {technician}. Technical
                  Service Head picks the officer from Task assignment.
                </p>
              </>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
