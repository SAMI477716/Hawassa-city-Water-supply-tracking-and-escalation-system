import { Icon } from "./Icon";

export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="empty">
      <Icon name="drop" />
      <h2>{title}</h2>
      <p>{body}</p>
    </div>
  );
}
