import { Link } from "react-router-dom";

export function PanelTitle({ title, link }: { title: string; link?: string }) {
  return (
    <div className="panel-title">
      <h2>{title}</h2>
      {link && <Link to={link}>View all</Link>}
    </div>
  );
}
