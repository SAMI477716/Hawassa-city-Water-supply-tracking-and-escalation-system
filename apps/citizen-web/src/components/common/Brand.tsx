import { Link } from "react-router-dom";

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Hawassa Water home">
      <span className="drop">◒</span>
      <span>
        HAWASSA WATER<small>Service request tracking system</small>
      </span>
    </Link>
  );
}
