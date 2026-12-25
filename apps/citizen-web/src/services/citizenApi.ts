import type {
  ApiCaseDetailDto,
  ApiCaseDto,
  ApiEscalationDto,
  ApiNotificationDto,
  ApiPropertyDto,
  CaseKind,
  CitizenAccount,
  Locale,
  Escalation,
  Notification,
  OnboardingResponse,
  Property,
  WaterCase,
} from "@/types";
import { apiRequest } from "./apiClient";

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
    propertyLabel: prop?.label ?? "Linked property",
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

function mapNotification(dto: ApiNotificationDto): Notification {
  return {
    id: dto.id,
    title: dto.title,
    body: dto.body,
    createdAt: dto.createdAt,
    read: Boolean(dto.readAt),
  };
}

export function getMe(
  token: string,
  signal?: AbortSignal,
): Promise<CitizenAccount> {
  return apiRequest<CitizenAccount>("/me", { token, signal });
}

export function onboardHousehold(
  token: string,
  input: { displayName: string; locale: Locale },
): Promise<OnboardingResponse> {
  return apiRequest<OnboardingResponse>("/households", {
    method: "POST",
    token,
    body: {
      displayName: input.displayName.trim(),
      locale: input.locale,
    },
  });
}

export function updateLocalePreference(
  token: string,
  locale: Locale,
): Promise<{ preferredLocale: Locale }> {
  return apiRequest<{ preferredLocale: Locale }>("/me/preferences", {
    method: "PATCH",
    token,
    body: { locale },
  });
}

export async function listProperties(token: string): Promise<Property[]> {
  const dtos = await apiRequest<ApiPropertyDto[]>("/properties", { token });
  return dtos.map(mapProperty);
}

export async function listCases(
  token: string,
  properties: Property[] = [],
  page = 1,
  pageSize = 50,
): Promise<WaterCase[]> {
  const result = await apiRequest<{
    items: ApiCaseDto[];
    page: number;
    pageSize: number;
    total: number;
  }>(`/cases?page=${page}&pageSize=${pageSize}`, { token });
  const propMap = new Map(properties.map((p) => [p.id, p]));
  return result.items.map((item) => mapCase(item, propMap));
}

export async function getCaseDetail(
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

export async function submitCase(
  token: string,
  input: {
    kind: CaseKind;
    categoryCode: string;
    propertyId: string;
    description: string;
    relatedRequestReference?: string;
  },
  idempotencyKey: string,
  properties: Property[] = [],
): Promise<WaterCase> {
  const created = await apiRequest<ApiCaseDto>("/cases", {
    method: "POST",
    token,
    idempotencyKey,
    body: {
      kind: input.kind,
      categoryCode: input.categoryCode,
      propertyId: input.propertyId,
      description: input.description.trim(),
      details: {},
      relatedRequestReference: input.relatedRequestReference ?? null,
    },
  });
  const propMap = new Map(properties.map((p) => [p.id, p]));
  return mapCase(created, propMap, input.description.trim());
}

export function submitFollowUp(
  token: string,
  reference: string,
  input: { reason: string; message: string },
): Promise<ApiCaseDetailDto> {
  return apiRequest<ApiCaseDetailDto>(
    `/cases/${encodeURIComponent(reference)}/follow-ups`,
    {
      method: "POST",
      token,
      body: { reason: input.reason.trim(), message: input.message.trim() },
    },
  );
}

export function submitInformationResponse(
  token: string,
  reference: string,
  response: string,
): Promise<ApiCaseDetailDto> {
  return apiRequest<ApiCaseDetailDto>(
    `/cases/${encodeURIComponent(reference)}/information-responses`,
    {
      method: "POST",
      token,
      body: { response: response.trim() },
    },
  );
}

export function submitEscalation(
  token: string,
  reference: string,
  reason: string,
): Promise<{ id: string; status: string; reference: string }> {
  return apiRequest<{ id: string; status: string; reference: string }>(
    `/cases/${encodeURIComponent(reference)}/escalations`,
    {
      method: "POST",
      token,
      body: { reason: reason.trim() },
    },
  );
}

export async function listEscalations(token: string): Promise<Escalation[]> {
  const dtos = await apiRequest<ApiEscalationDto[]>("/escalations", { token });
  return dtos.map((dto) => ({
    id: dto.id,
    caseReference: dto.reference,
    reason: dto.reason,
    state: dto.status,
    submittedAt: dto.createdAt,
    reviewer: dto.reviewerId ?? undefined,
  }));
}

export async function listNotifications(token: string): Promise<Notification[]> {
  const dtos = await apiRequest<ApiNotificationDto[]>("/notifications", {
    token,
  });
  return dtos.map(mapNotification);
}

export function markNotificationRead(token: string, id: string): Promise<void> {
  return apiRequest<void>(`/notifications/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token,
  });
}
