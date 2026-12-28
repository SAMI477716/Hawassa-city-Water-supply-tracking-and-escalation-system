import { categories } from "@hawassa/demo-data";

export type StaffCaseAction =
  | "accept"
  | "reject"
  | "resolve"
  | "close"
  | "request_information"
  | "publish_update"
  | "record_milestone"
  | "assign"
  | "start_work";

export type TechnicianRole = "plumber" | "surveyor" | "technician";

type ActionCopy = {
  label: string;
  hint: string;
  successTitle: string;
  defaultNote?: string;
  requireNote?: number;
  tone?: "primary" | "secondary" | "danger";
  group: "review" | "complete" | "update";
};

export const ACTION_COPY: Record<string, ActionCopy> = {
  accept: {
    label: "Accept request",
    hint: "Move the case into branch review. TSH then assigns the plumber or surveyor.",
    successTitle: "You accepted this request",
    defaultNote: "Your request was accepted and is now under review at the branch.",
    tone: "primary",
    group: "review",
  },
  request_information: {
    label: "Request information",
    hint: "Ask the citizen for a specific missing document or detail.",
    successTitle: "You asked the citizen for more information",
    requireNote: 12,
    tone: "secondary",
    group: "review",
  },
  reject: {
    label: "Reject request",
    hint: "The citizen will see your reason.",
    successTitle: "You rejected this request",
    requireNote: 8,
    tone: "danger",
    group: "review",
  },
  resolve: {
    label: "Mark resolved",
    hint: "The work is done and waiting for closure.",
    successTitle: "You marked this request resolved",
    defaultNote: "The requested work has been completed.",
    tone: "primary",
    group: "complete",
  },
  close: {
    label: "Close request",
    hint: "End the case after resolution.",
    successTitle: "You closed this request",
    defaultNote: "This request is now closed.",
    tone: "primary",
    group: "complete",
  },
  publish_update: {
    label: "Send citizen update",
    hint: "Status stays the same. Only the message is published.",
    successTitle: "You published an update",
    requireNote: 3,
    tone: "secondary",
    group: "update",
  },
  record_milestone: {
    label: "Record progress",
    hint: "Log that field work is moving.",
    successTitle: "You recorded a progress milestone",
    defaultNote: "Technical work is in progress.",
    tone: "primary",
    group: "update",
  },
};

const GROUP_LABEL: Record<ActionCopy["group"], string> = {
  review: "Review",
  complete: "Complete",
  update: "Citizen update",
};

export function actionLabel(action: string) {
  return ACTION_COPY[action]?.label ?? action.replaceAll("_", " ");
}

export function actionGroups(actions: string[]) {
  const groups: { key: ActionCopy["group"]; label: string; actions: string[] }[] =
    [];
  (["review", "complete", "update"] as const).forEach((key) => {
    const items = actions.filter((action) => ACTION_COPY[action]?.group === key);
    if (items.length) groups.push({ key, label: GROUP_LABEL[key], actions: items });
  });
  const leftover = actions.filter((action) => !ACTION_COPY[action]);
  if (leftover.length) {
    groups.push({ key: "update", label: "Other", actions: leftover });
  }
  return groups;
}

export function noteForAction(action: string, typed: string) {
  const copy = ACTION_COPY[action];
  const trimmed = typed.trim();
  if (trimmed) return trimmed;
  return copy?.defaultNote ?? "";
}

export function validateActionNote(action: string, typed: string) {
  const copy = ACTION_COPY[action];
  const prepared = noteForAction(action, typed);
  const needed = copy?.requireNote ?? 0;
  if (needed && prepared.length < needed) {
    return copy?.hint ?? "Enter a citizen-visible message.";
  }
  if (!prepared) {
    return "Write what the citizen should see, or use the suggested message.";
  }
  return "";
}

export function technicianRoleForCase(
  item: { categoryCode: string; relatedRequestReference?: string | null },
  related: { reference: string; categoryCode: string }[] = [],
): TechnicianRole {
  const fromCode = (code?: string): TechnicianRole | null => {
    const kind = categories.find((row) => row.code === code)?.defaultTaskKind;
    if (kind === "plumbing") return "plumber";
    if (kind === "survey") return "surveyor";
    return null;
  };
  return (
    fromCode(item.categoryCode) ??
    fromCode(related.find((row) => row.reference === item.relatedRequestReference)?.categoryCode) ??
    "technician"
  );
}

export function tshAssignMessage(role: TechnicianRole) {
  return `TSH will assign a ${role}.`;
}

export function successForAction(
  action: string,
  note: string,
  status: string,
  technician?: TechnicianRole,
) {
  const copy = ACTION_COPY[action];
  const statusLabel = status.replaceAll("_", " ");
  const next =
    action === "accept" ? ` ${tshAssignMessage(technician ?? "technician")}` : "";
  return {
    title: copy?.successTitle ?? `You recorded “${actionLabel(action)}”`,
    body: `Current status: ${statusLabel}.${next} The citizen can see the message below.`,
    quote: note,
  };
}
