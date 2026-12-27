import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { transitionCase } from "@hawassa/demo-data";
import { useStaff } from "@/context/StaffContext";
import { WaterCase } from "@/types";
import { Status } from "@/components/common/Status";
import { PanelTitle } from "@/components/common/PanelTitle";
import { actionTarget, categoryNameFor, formatDate } from "@/utils/format";
import { caseActionsFor, hasPermission, rolePrefix } from "@/auth/permissions";
import { NotFoundPage } from "./NotFoundPage";

export function CaseDetailPage() {
  const { reference } = useParams();
  const {
    state,
    isLiveApiMode,
    fetchStaffCaseByReference,
    actOnCase,
    staffAccount,
  } = useStaff();
  const cached = state.cases.find((entry) => entry.reference === reference);
  const [liveItem, setLiveItem] = useState<WaterCase | null>(null);
  const [loading, setLoading] = useState(isLiveApiMode);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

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

  const act = async (action: keyof typeof actionTarget) => {
    setBusy(true);
    setError("");
    try {
      const updated = await actOnCase(item, action, note);
      if (isLiveApiMode) {
        setLiveItem(updated);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  const actExtra = async (
    action: "request_information" | "publish_update",
  ) => {
    if (action === "request_information" && note.trim().length < 12) {
      setError("Explain what is missing or what the citizen must send.");
      return;
    }
    if (action === "publish_update" && note.trim().length < 3) {
      setError("Enter a citizen-visible update.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const updated = await actOnCase(item, action, note.trim());
      if (isLiveApiMode) {
        setLiveItem(updated);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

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
  const available = Object.entries(actionTarget).filter(([action, target]) => {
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
  });
  const canRequestInfo = hasPermission(staffAccount?.roleCode, "cases.review");
  const canPublish = allowed.includes("publish_update");
  const canAssign = hasPermission(staffAccount?.roleCode, "technical.assign");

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
                <dd>{item.branchCode} · Dato Odahe</dd>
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
              {item.timeline.map((entry) => (
                <li key={entry.id}>
                  <i />
                  <div>
                    <strong>{entry.title}</strong>
                    <p>{entry.note}</p>
                    <small>
                      {formatDate(entry.at)} · {entry.visibility}
                    </small>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <aside>
          <section className="panel action-card">
            <PanelTitle title="Staff actions" />
            {error && <div className="error">{error}</div>}
            <label>
              Citizen-visible note
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Explain what is missing or what the citizen must send."
              />
            </label>
            <small>
              Request information only after writing the exact message the
              citizen should see.
            </small>
            <div className="action-list">
              {available.map(([action]) => (
                <button
                  className="button"
                  key={action}
                  disabled={busy}
                  onClick={() => void act(action as keyof typeof actionTarget)}
                >
                  {action.replace("_", " ")}
                </button>
              ))}
              {!["closed", "rejected"].includes(item.status) && (
                <>
                  {canRequestInfo &&
                    ["under_review", "assigned", "in_progress"].includes(
                      item.status,
                    ) && (
                      <button
                        className="button secondary"
                        disabled={busy}
                        onClick={() => void actExtra("request_information")}
                      >
                        request information
                      </button>
                    )}
                  {canPublish && (
                    <button
                      className="button secondary"
                      disabled={busy}
                      onClick={() => void actExtra("publish_update")}
                    >
                      publish update
                    </button>
                  )}
                  {canAssign && (
                    <Link className="button" to={`${prefix}/assign`}>
                      assign technical task
                    </Link>
                  )}
                </>
              )}
              {!available.length &&
                !canRequestInfo &&
                !canPublish &&
                !canAssign && (
                  <p>No further actions are available.</p>
                )}
            </div>
            <small>
              Every action records the actor, time, version, and rationale.
            </small>
          </section>
          <section className="panel">
            <PanelTitle title="Assignment" />
            <p>
              <strong>{item.assignedTo ?? "Not assigned"}</strong>
            </p>
            <p>
              {staffAccount?.roleCode ?? "Customer Service Head"} · Dato Odahe
            </p>
          </section>
          <section className="panel">
            <PanelTitle title="Case version" />
            <code>v{item.version}</code>
            <p>
              Updates require the expected version to prevent conflicting
              writes.
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
