import { useStaff } from "@/context/StaffContext";
import { PageTitle } from "@/components/common/PageTitle";
import { formatDate } from "@/utils/format";

export function NotificationsPage() {
  const { state, markNotificationAsRead } = useStaff();
  return (
    <>
      <PageTitle eyebrow="Staff inbox" title="Notifications" />
      <section className="panel">
        {state.notifications.length ? (
          state.notifications.map((item) => (
            <button
              className="activity"
              key={item.id}
              type="button"
              onClick={() => void markNotificationAsRead(item.id)}
            >
              <i />
              <div>
                <strong>{item.title}</strong>
                <p>{item.body}</p>
                <small>{formatDate(item.createdAt)}</small>
              </div>
            </button>
          ))
        ) : (
          <p>No notifications yet.</p>
        )}
      </section>
    </>
  );
}
