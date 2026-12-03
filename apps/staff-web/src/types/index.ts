import type { CaseKind, CaseStatus } from "@hawassa/demo-data";

export type {
  CaseKind,
  CaseStatus,
  Category,
  DemoState,
  Escalation,
  Notification,
  Property,
  TimelineItem,
  WaterCase,
} from "@hawassa/demo-data";

export type ApiProblem = {
  type?: string;
  title?: string;
  status?: number;
  code?: string;
  detail?: string;
  traceId?: string;
};

export type StaffAccount = {
  id: string;
  displayName: string;
  kind: "citizen" | "staff";
  preferredLocale: string;
  branchId?: string | null;
  roleCode?: string | null;
};

export type ApiPropertyDto = {
  id: string;
  householdId: string;
  branchId: string;
  label: string;
  address: string;
  waterCustomerNumber?: string | null;
};

export type ApiCaseDto = {
  id: string;
  reference: string;
  kind: CaseKind;
  categoryCode: string;
  propertyId: string;
  branchId: string;
  status: CaseStatus;
  submittedAt: string;
  acceptedAt?: string | null;
  resolvedAt?: string | null;
  version: number;
};

export type ApiCaseDetailDto = {
  case: ApiCaseDto;
  description: string;
  timeline: Array<{
    id: string;
    type: string;
    status?: CaseStatus | null;
    note: string;
    visibility: "citizen" | "staff";
    createdAt: string;
  }>;
};

export type ApiEscalationDto = {
  id: string;
  reference: string;
  reason: string;
  status: "pending_review" | "under_review" | "referred" | "resolved";
  createdAt: string;
  reviewerId?: string | null;
};

export type ApiNotificationDto = {
  id: string;
  recipientAccountId: string;
  caseId?: string | null;
  eventType: string;
  title: string;
  body: string;
  createdAt: string;
  readAt?: string | null;
};
