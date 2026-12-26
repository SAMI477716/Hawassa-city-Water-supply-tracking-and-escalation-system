import { categories } from "@hawassa/demo-data";

export const actionTarget = {
  accept: "under_review",
  assign: "assigned",
  start_work: "in_progress",
  record_milestone: "in_progress",
  resolve: "resolved",
  close: "closed",
  reject: "rejected",
} as const;

export function formatDate(value?: string): string {
  return value
    ? new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Africa/Addis_Ababa",
      }).format(new Date(value))
    : "—";
}

export function categoryNameFor(code: string): string {
  return categories.find((item) => item.code === code)?.name.en ?? code;
}
