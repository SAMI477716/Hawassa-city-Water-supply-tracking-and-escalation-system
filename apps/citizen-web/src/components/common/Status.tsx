import { WaterCase } from "@hawassa/demo-data";

export function Status({ status }: Pick<WaterCase, "status">) {
  return (
    <span className={`status status-${status}`}>
      {status.replaceAll("_", " ")}
    </span>
  );
}
