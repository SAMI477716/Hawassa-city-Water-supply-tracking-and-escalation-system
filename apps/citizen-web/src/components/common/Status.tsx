import { WaterCase } from "@hawassa/demo-data";
import { useApp } from "@/context/AppContext";
import { statusLabel } from "@/utils/copy";

export function Status({ status }: Pick<WaterCase, "status">) {
  const { t } = useApp();
  return (
    <span className={`status status-${status}`}>
      {statusLabel(t, status)}
    </span>
  );
}