import { useApp } from "@/context/AppContext";

export function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: string;
}) {
  const { isLiveApiMode } = useApp();
  return (
    <div className={`stat ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>
        {isLiveApiMode ? "live household records" : "synthetic demo records"}
      </small>
    </div>
  );
}
