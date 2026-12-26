import { Link } from "react-router-dom";
import { Droplets } from "lucide-react";

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Hawassa Water home">
      <span className="drop">
        <Droplets size={18} strokeWidth={2} />
      </span>
      <span>
        HAWASSA WATER<small>Service request tracking system</small>
      </span>
    </Link>
  );
}
