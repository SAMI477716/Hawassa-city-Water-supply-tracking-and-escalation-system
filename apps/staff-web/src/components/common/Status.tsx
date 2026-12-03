import { WaterCase } from "@hawassa/demo-data";

export function Status({ status }: Pick<WaterCase, "status">) {
  return (
    <span className={`status s-${status}`}>{status.replaceAll("_", " ")}</span>
  );
}
