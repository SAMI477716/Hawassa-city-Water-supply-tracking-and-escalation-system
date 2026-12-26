import { NavIcon } from "./NavIcon";

export function Brand() {
  return (
    <div className="brand">
      <span>
        <NavIcon name="drop" size={18} />
      </span>
      <strong>
        HAWASSA<small>WATER SERVICE</small>
      </strong>
    </div>
  );
}
