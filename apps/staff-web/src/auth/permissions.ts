export const STAFF_ROLES = {
  customerServiceHead: "customer_service_head",
  technicalServiceHead: "technical_service_head",
  surveyor: "surveyor",
  plumber: "plumber",
  branchManager: "branch_manager",
  systemAdmin: "system_admin",
} as const;

export type StaffRole = (typeof STAFF_ROLES)[keyof typeof STAFF_ROLES];

export type StaffPermission =
  | "dashboard"
  | "cases.view"
  | "cases.review"
  | "cases.walkin"
  | "cases.monitor"
  | "technical.queue"
  | "technical.assign"
  | "technical.monitor"
  | "technical.verify"
  | "tasks.survey"
  | "tasks.plumbing"
  | "tasks.history"
  | "escalations.first"
  | "escalations.final"
  | "reports"
  | "admin.accounts"
  | "admin.branches"
  | "admin.categories"
  | "admin.delay_rules"
  | "admin.audit"
  | "claims.review"
  | "notifications"
  | "profile";

export const ROLE_LABELS: Record<string, string> = {
  customer_service_head: "Customer Service Head",
  technical_service_head: "Technical Service Head",
  surveyor: "Surveyor",
  plumber: "Plumber",
  branch_manager: "Branch Manager",
  system_admin: "System Administrator",
};

export const ROLE_PERMISSIONS: Record<string, StaffPermission[]> = {
  customer_service_head: [
    "dashboard",
    "cases.view",
    "cases.review",
    "cases.walkin",
    "claims.review",
    "escalations.first",
    "notifications",
    "profile",
  ],
  technical_service_head: [
    "dashboard",
    "technical.queue",
    "technical.assign",
    "technical.monitor",
    "technical.verify",
    "notifications",
    "profile",
  ],
  surveyor: [
    "dashboard",
    "tasks.survey",
    "tasks.history",
    "notifications",
    "profile",
  ],
  plumber: [
    "dashboard",
    "tasks.plumbing",
    "tasks.history",
    "notifications",
    "profile",
  ],
  branch_manager: [
    "dashboard",
    "cases.monitor",
    "claims.review",
    "escalations.final",
    "reports",
    "notifications",
    "profile",
  ],
  system_admin: [
    "dashboard",
    "admin.accounts",
    "admin.branches",
    "admin.categories",
    "admin.delay_rules",
    "admin.audit",
    "profile",
  ],
};

const ROLE_PREFIX: Record<string, string> = {
  customer_service_head: "/csh",
  technical_service_head: "/tsh",
  surveyor: "/surveyor",
  plumber: "/plumber",
  branch_manager: "/branch-manager",
  system_admin: "/system-admin",
};

export function rolePrefix(role?: string | null) {
  return ROLE_PREFIX[role ?? ""] ?? "/csh";
}

export function homePath(role?: string | null) {
  return `${rolePrefix(role)}/dashboard`;
}

export function hasPermission(
  role: string | null | undefined,
  permission: StaffPermission,
) {
  const code = role || STAFF_ROLES.customerServiceHead;
  return ROLE_PERMISSIONS[code]?.includes(permission) ?? false;
}

export function navItems(role?: string | null) {
  const prefix = rolePrefix(role);
  const items: { to: string; label: string; icon: string; permission: StaffPermission }[] = [
    { to: `${prefix}/dashboard`, label: "Dashboard", icon: "dashboard", permission: "dashboard" },
    { to: `${prefix}/cases`, label: "Service requests", icon: "cases", permission: "cases.view" },
    { to: `${prefix}/walk-ins/new`, label: "Walk-in entry", icon: "walkin", permission: "cases.walkin" },
    { to: `${prefix}/property-claims`, label: "Property claims", icon: "home", permission: "claims.review" },
    { to: `${prefix}/escalations`, label: "Escalations", icon: "flag", permission: "escalations.first" },
    { to: `${prefix}/queue`, label: "Technical queue", icon: "queue", permission: "technical.queue" },
    { to: `${prefix}/assign`, label: "Task assignment", icon: "assign", permission: "technical.assign" },
    { to: `${prefix}/monitor`, label: "Task monitoring", icon: "monitor", permission: "technical.monitor" },
    { to: `${prefix}/verify`, label: "Verification", icon: "verify", permission: "technical.verify" },
    { to: `${prefix}/tasks`, label: "My survey tasks", icon: "tasks", permission: "tasks.survey" },
    { to: `${prefix}/tasks`, label: "My plumbing tasks", icon: "tasks", permission: "tasks.plumbing" },
    { to: `${prefix}/history`, label: "Task history", icon: "history", permission: "tasks.history" },
    { to: `${prefix}/cases`, label: "Branch cases", icon: "cases", permission: "cases.monitor" },
    { to: `${prefix}/escalations`, label: "Final review", icon: "flag", permission: "escalations.final" },
    { to: `${prefix}/reports`, label: "Reports", icon: "audit", permission: "reports" },
    { to: `${prefix}/accounts`, label: "Staff accounts", icon: "users", permission: "admin.accounts" },
    { to: `${prefix}/branches`, label: "Branches", icon: "branches", permission: "admin.branches" },
    { to: `${prefix}/categories`, label: "Service categories", icon: "drop", permission: "admin.categories" },
    { to: `${prefix}/delay-rules`, label: "Delay rules", icon: "rules", permission: "admin.delay_rules" },
    { to: `${prefix}/audit`, label: "Audit", icon: "audit", permission: "admin.audit" },
    { to: `${prefix}/notifications`, label: "Notifications", icon: "bell", permission: "notifications" },
    { to: `${prefix}/profile`, label: "Profile", icon: "profile", permission: "profile" },
    { to: `${prefix}/settings`, label: "Settings", icon: "settings", permission: "profile" },
  ];
  return items.filter((item) => hasPermission(role, item.permission));
}

export function caseActionsFor(role?: string | null): string[] {
  if (hasPermission(role, "cases.review")) {
    return ["accept", "request_information", "reject", "resolve", "close", "publish_update"];
  }
  if (hasPermission(role, "cases.monitor")) {
    return ["resolve", "close", "publish_update"];
  }
  if (hasPermission(role, "technical.queue")) {
    return ["publish_update", "record_milestone"];
  }
  return [];
}
