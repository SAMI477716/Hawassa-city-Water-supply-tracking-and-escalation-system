import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="empty">
      <h1>Not found</h1>
      <p>The requested review record does not exist.</p>
      <Link className="button" to="/dashboard">
        Return to dashboard
      </Link>
    </div>
  );
}
