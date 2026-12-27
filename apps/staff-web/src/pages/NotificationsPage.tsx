import { useStaff } from "@/context/StaffContext";
import { PageTitle } from "@/components/common/PageTitle";
import { formatDate } from "@/utils/format";

export function NotificationsPage() {
  const { state, markNotificationAsRead } = useStaff();
  const unread = state.notifications.filter((item) => !item.read);

  const markAll = async () => {
    for (const item of unread) {
      await markNotificationAsRead(item.id);
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="Staff inbox"
        title="Notifications"
        action={
          unread.length > 0 ? (
            <button className="button" type="button" onClick={() => void markAll()}>
              Mark as read
            </button>
          ) : undefined
        }
      />
      <section className="panel">
        {state.notifications.length ? (
          state.notifications.map((item) => (
            <article
              className={`activity${item.read ? "" : " unread"}`}
              key={item.id}
            >
              <i />
              <div>
                <strong>{item.title}</strong>
                <p>{item.body}</p>
                <small>{formatDate(item.createdAt)}</small>
              </div>
              {!item.read && (
                <button
                  className="button secondary"
                  type="button"
                  onClick={() => void markNotificationAsRead(item.id)}
                >
                  Mark as read
                </button>
              )}
            </article>
          ))
        ) : (
          <p>No notifications yet.</p>
        )}
      </section>
    </>
  );
}
