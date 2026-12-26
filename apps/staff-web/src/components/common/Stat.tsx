export function Stat({
  label,
  value,
  tone,
  hint = "Authorized scope",
}: {
  label: string;
  value: number | string;
  tone: string;
  hint?: string;
}) {
  return (
    <div className={`stat ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{hint}</small>
    </div>
  );
}
