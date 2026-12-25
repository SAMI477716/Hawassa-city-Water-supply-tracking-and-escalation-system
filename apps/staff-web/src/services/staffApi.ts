import type {
  ApiCaseDetailDto,
  ApiCaseDto,
  ApiEscalationDto,
  ApiNotificationDto,
  ApiPropertyDto,
  Escalation,
  Notification,
  Property,
  WaterCase,
} from "@/types";
import { API_BASE_URL, apiRequest } from "./apiClient";

const BRANCH_ID_TO_CODE: Record<string, string> = {
  "10000000-0000-0000-0000-000000000001": "DO",
  "10000000-0000-0000-0000-000000000002": "HA",
  "10000000-0000-0000-0000-000000000003": "AD",
  "10000000-0000-0000-0000-000000000004": "ME",
  "10000000-0000-0000-0000-000000000005": "TA",
  "10000000-0000-0000-0000-000000000006": "MI",
};

function mapProperty(dto: ApiPropertyDto): Property {
  return {
    id: dto.id,
    label: dto.label,
    address: dto.address,
    branchCode: BRANCH_ID_TO_CODE[dto.branchId] ?? "DO",
    customerNumber: dto.waterCustomerNumber ?? undefined,
  };
}

function mapCase(
  dto: ApiCaseDto,
  propertiesById: Map<string, Property>,
  description = "",
  timeline: WaterCase["timeline"] = [],
): WaterCase {
  const prop = propertiesById.get(dto.propertyId);
  return {
    id: dto.id,
    reference: dto.reference,
    kind: dto.kind,
    categoryCode: dto.categoryCode,
    propertyId: dto.propertyId,
    propertyLabel: prop?.label ?? "Branch property",
    branchCode: prop?.branchCode ?? BRANCH_ID_TO_CODE[dto.branchId] ?? "DO",
    description,
    status: dto.status,
    submittedAt: dto.submittedAt,
    acceptedAt: dto.acceptedAt ?? undefined,
    resolvedAt: dto.resolvedAt ?? undefined,
    overdue: false,
    version: dto.version,
    timeline,
  };
}

export async function listStaffProperties(token: string): Promise<Property[]> {
  const dtos = await apiRequest<ApiPropertyDto[]>("/properties", { token });
  return dtos.map(mapProperty);
}

export async function listStaffCases(
  token: string,
  properties: Property[] = [],
  status?: string,
): Promise<WaterCase[]> {
  const query =
    status && status !== "all"
      ? `?status=${encodeURIComponent(status)}`
      : "";
  const dtos = await apiRequest<ApiCaseDto[]>(`/staff/cases${query}`, {
    token,
  });
  const propMap = new Map(properties.map((p) => [p.id, p]));
  return dtos.map((item) => mapCase(item, propMap));
}

export async function getStaffCaseDetail(
  token: string,
  reference: string,
  properties: Property[] = [],
): Promise<WaterCase> {
  const detail = await apiRequest<ApiCaseDetailDto>(
    `/cases/${encodeURIComponent(reference)}`,
    { token },
  );
  const propMap = new Map(properties.map((p) => [p.id, p]));
  const timeline: WaterCase["timeline"] = detail.timeline.map((entry) => ({
    id: entry.id,
    status: entry.status ?? detail.case.status,
    title: (entry.status ?? entry.type).replaceAll("_", " "),
    note: entry.note,
    at: entry.createdAt,
    visibility: entry.visibility,
    type: entry.type,
  }));
  return mapCase(detail.case, propMap, detail.description, timeline);
}

export async function performStaffCaseAction(
  token: string,
  reference: string,
  input: {
    action: string;
    expectedVersion: number;
    note: string;
    internal?: boolean;
  },
  properties: Property[] = [],
): Promise<WaterCase> {
  const detail = await apiRequest<ApiCaseDetailDto>(
    `/staff/cases/${encodeURIComponent(reference)}/actions`,
    {
      method: "POST",
      token,
      body: {
        action: input.action,
        expectedVersion: input.expectedVersion,
        note: input.note,
        internal: input.internal ?? false,
      },
    },
  );
  const propMap = new Map(properties.map((p) => [p.id, p]));
  const timeline: WaterCase["timeline"] = detail.timeline.map((entry) => ({
    id: entry.id,
    status: entry.status ?? detail.case.status,
    title: (entry.status ?? entry.type).replaceAll("_", " "),
    note: entry.note,
    at: entry.createdAt,
    visibility: entry.visibility,
    type: entry.type,
  }));
  return mapCase(detail.case, propMap, detail.description, timeline);
}

export async function listStaffEscalations(
  token: string,
): Promise<Escalation[]> {
  const dtos = await apiRequest<ApiEscalationDto[]>("/staff/escalations", {
    token,
  });
  return dtos.map((dto) => ({
    id: dto.id,
    caseReference: dto.reference,
    reason: dto.reason,
    state: dto.status,
    submittedAt: dto.createdAt,
    reviewer: dto.reviewerId ?? undefined,
  }));
}

export async function listStaffNotifications(
  token: string,
): Promise<Notification[]> {
  const dtos = await apiRequest<ApiNotificationDto[]>("/notifications", {
    token,
  });
  return dtos.map((dto) => ({
    id: dto.id,
    title: dto.title,
    body: dto.body,
    createdAt: dto.createdAt,
    read: Boolean(dto.readAt),
  }));
}

export function markStaffNotificationRead(
  token: string,
  id: string,
): Promise<void> {
  return apiRequest<void>(`/notifications/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token,
  });
}

export async function createStaffWalkIn(
  token: string,
  input: {
    kind: "service_request" | "complaint";
    categoryCode: string;
    propertyId: string;
    description: string;
  },
  properties: Property[] = [],
): Promise<WaterCase> {
  const created = await apiRequest<ApiCaseDto>("/staff/walk-ins", {
    method: "POST",
    token,
    body: {
      kind: input.kind,
      categoryCode: input.categoryCode,
      propertyId: input.propertyId,
      description: input.description.trim(),
      details: {},
    },
  });
  const propMap = new Map(properties.map((p) => [p.id, p]));
  return mapCase(created, propMap, input.description.trim());
}

export async function reviewStaffEscalation(
  token: string,
  id: string,
  input: { action: "acknowledge" | "refer" | "resolve"; response?: string },
): Promise<Escalation> {
  const dto = await apiRequest<ApiEscalationDto>(
    `/staff/escalations/${encodeURIComponent(id)}/review`,
    {
      method: "POST",
      token,
      body: {
        action: input.action,
        response: input.response?.trim() ?? "",
      },
    },
  );
  return {
    id: dto.id,
    caseReference: dto.reference,
    reason: dto.reason,
    state: dto.status,
    submittedAt: dto.createdAt,
    reviewer: dto.reviewerId ?? undefined,
  };
}

export async function getStaffReportSummary(token: string): Promise<{
  total: number;
  open: number;
  complaints: number;
}> {
  return apiRequest<{ total: number; open: number; complaints: number }>(
    "/staff/reports/summary",
    { token },
  );
}

export async function downloadStaffCasesCsv(token: string): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/staff/reports/cases.csv`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error(`Failed to export CSV (status ${response.status})`);
  }
  return await response.text();
}
