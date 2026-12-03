import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";
import { Empty } from "@/components/common/Empty";
import { formatDate } from "@/utils/format";

export function NotificationsPage() {
  const { state, t, markNotificationAsRead } = useApp();
  return (
    <Layout portal>
      <Page>
        <div className="page-title">
          <div>
            <span className="eyebrow">Inbox</span>
            <h1>{t.navInbox}</h1>
          </div>
        </div>
        <div className="panel notification-list">
          {state.notifications.length ? (
            state.notifications.map((item) => (
              <button
                key={item.id}
                onClick={() => void markNotificationAsRead(item.id)}
              >
                <span className={!item.read ? "unread-dot" : ""} />
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.body}</p>
                  <small>{formatDate(item.createdAt)}</small>
                </div>
              </button>
            ))
          ) : (
            <Empty
              title="No notifications"
              body="Case updates and status changes will appear here."
            />
          )}
        </div>
      </Page>
    </Layout>
  );
}
