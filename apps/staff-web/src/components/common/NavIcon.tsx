import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BadgeCheck,
  Bell,
  Building2,
  ClipboardList,
  Droplets,
  Flag,
  GitBranch,
  History,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MapPin,
  Plus,
  ScrollText,
  Settings,
  Timer,
  UserCog,
  UserRound,
  Users,
  Wrench,
  Home,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  cases: ClipboardList,
  walkin: Plus,
  flag: Flag,
  queue: ListChecks,
  assign: UserCog,
  monitor: Activity,
  verify: BadgeCheck,
  tasks: Wrench,
  history: History,
  building: Building2,
  users: Users,
  branches: GitBranch,
  rules: Timer,
  audit: ScrollText,
  bell: Bell,
  profile: UserRound,
  settings: Settings,
  pin: MapPin,
  out: LogOut,
  drop: Droplets,
  home: Home,
};

export function NavIcon({
  name,
  size = 18,
}: {
  name: string;
  size?: number;
}) {
  const Icon = ICONS[name] ?? LayoutDashboard;
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" />;
}
