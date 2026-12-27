import type { CaseKind, CaseStatus, Locale } from "@hawassa/demo-data";

export type {
  CaseKind,
  CaseStatus,
  Category,
  DemoState,
  Escalation,
  Locale,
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

export type CitizenAccount = {
  id: string;
  displayName: string;
  kind: "citizen" | "staff";
  preferredLocale: Locale;
  branchId?: string | null;
  roleCode?: string | null;
};

export type AccountStatus =
  | "loading"
  | "onboarded"
  | "needs_onboarding"
  | "error";

export type OnboardingResponse = {
  householdId: string;
  accountId: string;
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
  response?: string | null;
  resolvedAt?: string | null;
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
