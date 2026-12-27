import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";
import { Empty } from "@/components/common/Empty";
import { formatDate } from "@/utils/format";

export function NotificationsPage() {
  const { state, t, markNotificationAsRead } = useApp();
  const unread = state.notifications.filter((item) => !item.read);

  const markAll = async () => {
    for (const item of unread) {
      await markNotificationAsRead(item.id);
    }
  };

  return (
    <Layout portal>
      <Page>
        <div className="page-title">
          <div>
            <span className="eyebrow">Inbox</span>
            <h1>{t.navInbox}</h1>
          </div>
          {unread.length > 0 && (
            <button className="button" type="button" onClick={() => void markAll()}>
              {t.markAsRead}
            </button>
          )}
        </div>
        <div className="panel notification-list">
          {state.notifications.length ? (
            state.notifications.map((item) => (
              <article
                key={item.id}
                className={`notification-row${item.read ? "" : " unread"}`}
              >
                <span className={!item.read ? "unread-dot" : ""} />
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.body}</p>
                  <small>{formatDate(item.createdAt)}</small>
                </div>
                {!item.read && (
                  <button
                    className="button small secondary"
                    type="button"
                    onClick={() => void markNotificationAsRead(item.id)}
                  >
                    {t.markAsRead}
                  </button>
                )}
              </article>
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
