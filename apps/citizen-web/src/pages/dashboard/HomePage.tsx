import { Link } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";
import { Stat } from "@/components/common/Stat";
import { CaseTable } from "@/components/common/CaseTable";
import { Empty } from "@/components/common/Empty";
import { formatDate } from "@/utils/format";

export function DashboardHomePage() {
  const { state, t, account, dataLoading, dataError, reloadPortalData } =
    useApp();
  const greeting = account?.displayName
    ? `Welcome back, ${account.displayName}`
    : t.welcome;
  const counts = {
    all: state.cases.length,
    pending: state.cases.filter((x) =>
      ["submitted", "under_review", "awaiting_information"].includes(x.status),
    ).length,
    progress: state.cases.filter((x) =>
      ["assigned", "in_progress"].includes(x.status),
    ).length,
    complete: state.cases.filter((x) =>
      ["resolved", "closed"].includes(x.status),
    ).length,
  };
  return (
    <Layout portal>
      <Page>
        <div className="page-title">
          <div>
            <span className="eyebrow">Citizen portal / {t.dashboard}</span>
            <h1>{greeting}</h1>
            <p>
              Your water services, requests, and updates — all in one place.
            </p>
          </div>
          <div className="actions">
            <Link className="button" to="/requests/new">
              + {t.newRequest}
            </Link>
            <Link className="button secondary" to="/complaints/new">
              {t.newComplaint}
            </Link>
          </div>
        </div>
        {dataError && (
          <div className="notice error">
            {dataError}{" "}
            <button
              className="button small secondary"
              type="button"
              onClick={() => void reloadPortalData()}
            >
              Retry
            </button>
          </div>
        )}
        <div className="stats">
          <Stat label="Total requests" value={counts.all} tone="blue" />
          <Stat label="Pending" value={counts.pending} tone="amber" />
          <Stat label="In progress" value={counts.progress} tone="cyan" />
          <Stat label="Completed" value={counts.complete} tone="green" />
        </div>
        <div className="content-grid">
          <div className="panel">
            <div className="panel-title">
              <h2>{t.recent}</h2>
              <Link to="/cases">View all requests</Link>
            </div>
            {dataLoading && !state.cases.length ? (
              <p>Loading requests...</p>
            ) : state.cases.length ? (
              <CaseTable cases={state.cases} />
            ) : (
              <Empty
                title="No requests yet"
                body="Submit a service request or complaint to track it here."
              />
            )}
          </div>
          <aside className="panel notifications">
            <div className="panel-title">
              <h2>{t.navInbox}</h2>
              <Link to="/notifications">View all</Link>
            </div>
            {state.notifications.length ? (
              state.notifications.slice(0, 3).map((note) => (
                <div className="notification" key={note.id}>
                  <span className={!note.read ? "unread-dot" : ""} />
                  <div>
                    <strong>{note.title}</strong>
                    <p>{note.body}</p>
                    <small>{formatDate(note.createdAt)}</small>
                  </div>
                </div>
              ))
            ) : (
              <p>No notifications yet.</p>
            )}
          </aside>
        </div>
      </Page>
    </Layout>
  );
}
