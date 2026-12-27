import type { LucideIcon } from "lucide-react";
import {
  Droplets,
  Gauge,
  Home,
  MessageSquare,
  Receipt,
  RefreshCw,
  Clock,
  Search,
  TriangleAlert,
  Waves,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  home: Home,
  gauge: Gauge,
  refresh: RefreshCw,
  drop: Droplets,
  clock: Clock,
  receipt: Receipt,
  message: MessageSquare,
  pipe: Waves,
  alert: TriangleAlert,
  search: Search,
};

export function Icon({ name }: { name: string }) {
  const Glyph = ICONS[name] ?? Droplets;
  return (
    <span className="service-icon" aria-hidden="true">
      <Glyph size={20} strokeWidth={1.75} />
    </span>
  );
}
