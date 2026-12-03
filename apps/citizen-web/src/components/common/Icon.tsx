export function Icon({ name }: { name: string }) {
  const glyph: Record<string, string> = {
    home: "⌂",
    gauge: "◴",
    refresh: "↻",
    drop: "◒",
    clock: "◷",
    receipt: "▤",
    message: "□",
  };
  return (
    <span className="service-icon" aria-hidden="true">
      {glyph[name] ?? "•"}
    </span>
  );
}
