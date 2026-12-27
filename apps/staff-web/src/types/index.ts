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
  branchName?: string | null;
  branchCode?: string | null;
};

export type TechnicalTask = {
  id: string;
  caseId: string;
  reference: string;
  categoryCode: string;
  locationSnapshot: string;
  kind: "survey" | "plumbing";
  status:
    | "assigned"
    | "accepted"
    | "in_progress"
    | "completed"
    | "returned"
    | "verified";
  assignedToAccountId: string;
  assignedToName?: string;
  instructions: string;
  findings?: string | null;
  returnReason?: string | null;
  dueAt?: string | null;
  createdAt: string;
  completedAt?: string | null;
  verifiedAt?: string | null;
};

export type StaffDirectoryPerson = {
  id: string;
  displayName: string;
  roleCode: string;
};

export type StaffAdminAccount = {
  id: string;
  displayName: string;
  clerkSubject: string;
  roleCode: string | null;
  branchId: string | null;
  isActive: boolean;
};

export type DelayRule = {
  id: string;
  branchId: string;
  thresholdDays: number;
  escalationRoute: string;
  version: number;
  createdById: string;
  createdAt: string;
  isCurrent: boolean;
};

export type AuditRow = {
  id: string;
  actorAccountId: string;
  eventType: string;
  resourceType: string;
  resourceId: string;
  metadataJson: string;
  createdAt: string;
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
  assignedStaffId?: string | null;
  assignedStaffName?: string | null;
  locationSnapshot?: string;
};

export type ApiCaseDetailDto = {
  case: ApiCaseDto;
  description: string;
  relatedRequestReference?: string | null;
  attachments?: Array<{
    id: string;
    fileName: string;
    contentType: string;
    sizeBytes: number;
    createdAt: string;
  }>;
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
