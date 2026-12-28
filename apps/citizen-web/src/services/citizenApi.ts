import { categories } from "@hawassa/demo-data";
import type {
  ApiCaseDetailDto,
  ApiCaseDto,
  ApiEscalationDto,
  ApiNotificationDto,
  ApiPropertyDto,
  CaseKind,
  Category,
  CitizenAccount,
  Locale,
  Escalation,
  Notification,
  OnboardingResponse,
  Property,
  WaterCase,
} from "@/types";
import { API_BASE_URL, ApiClientError, apiRequest } from "./apiClient";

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
  const result = await listCasePage(token, properties, page, pageSize);
  return result.items;
}

export async function listCasePage(
  token: string,
  properties: Property[] = [],
  page = 1,
  pageSize = 10,
): Promise<{ items: WaterCase[]; page: number; pageSize: number; total: number }> {
  const result = await apiRequest<{
    items: ApiCaseDto[];
    page: number;
    pageSize: number;
    total: number;
  }>(`/cases?page=${page}&pageSize=${pageSize}`, { token });
  const propMap = new Map(properties.map((p) => [p.id, p]));
  return {
    items: result.items.map((item) => mapCase(item, propMap)),
    page: result.page,
    pageSize: result.pageSize,
    total: result.total,
  };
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
  return {
    ...mapCase(detail.case, propMap, detail.description, timeline),
    relatedRequestReference: detail.relatedRequestReference ?? undefined,
    attachments: detail.attachments,
  };
}

export async function submitCase(
  token: string,
  input: {
    kind: CaseKind;
    categoryCode: string;
    propertyId: string;
    description: string;
    relatedRequestReference?: string;
    attachmentIds?: string[];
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
      attachmentIds: input.attachmentIds ?? [],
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

type ApiCategoryDto = {
  code: string;
  kind: CaseKind;
  domain?: string;
  defaultTaskKind?: string | null;
  icon?: string;
  isActive?: boolean;
  active?: boolean;
  name?: { en?: string; am?: string; sid?: string };
  description?: { en?: string; am?: string; sid?: string };
  nameKey?: string;
};

export function mapCategory(dto: ApiCategoryDto): Category {
  const demo = categories.find((item) => item.code === dto.code);
  const name = dto.name?.en
    ? {
        en: dto.name.en,
        am: dto.name.am || dto.name.en,
        sid: dto.name.sid || dto.name.en,
      }
    : demo?.name ?? { en: dto.code, am: dto.code, sid: dto.code };
  const description = dto.description?.en
    ? {
        en: dto.description.en,
        am: dto.description.am || dto.description.en,
        sid: dto.description.sid || dto.description.en,
      }
    : demo?.description ?? { en: "", am: "", sid: "" };
  return {
    code: dto.code,
    kind: dto.kind,
    domain:
      dto.domain === "sewerage" || demo?.domain === "sewerage"
        ? "sewerage"
        : "water",
    defaultTaskKind:
      dto.defaultTaskKind === "plumbing" || dto.defaultTaskKind === "survey"
        ? dto.defaultTaskKind
        : demo?.defaultTaskKind,
    icon: dto.icon || demo?.icon || "drop",
    name,
    description,
    active: dto.isActive ?? dto.active ?? true,
  };
}

export function listCategories(token?: string | null): Promise<Category[]> {
  return apiRequest<ApiCategoryDto[]>("/catalog/categories", { token }).then(
    (rows) => rows.map(mapCategory),
  );
}

export function listBranches(token: string) {
  return apiRequest<Array<{ id: string; code: string; name: string }>>(
    "/catalog/branches",
    { token },
  );
}

export async function uploadAttachment(
  token: string,
  file: File,
): Promise<{ id: string; fileName: string }> {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch(`${API_BASE_URL}/attachments`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    body,
  });
  if (!response.ok) {
    let problem: { detail?: string; title?: string; code?: string } | undefined;
    try {
      problem = (await response.json()) as typeof problem;
    } catch {
      problem = undefined;
    }
    throw new ApiClientError(
      problem?.detail ?? problem?.title ?? `Upload failed (${response.status})`,
      response.status,
      problem?.code,
    );
  }
  return (await response.json()) as { id: string; fileName: string };
}

export type PropertyClaim = {
  id: string;
  reference: string;
  label: string;
  address: string;
  branchName?: string;
  waterCustomerNumber?: string | null;
  status: "pending" | "approved" | "rejected";
  decisionNote?: string | null;
  createdAt: string;
};

export function listPropertyClaims(token: string) {
  return apiRequest<PropertyClaim[]>("/property-claims", { token });
}

export function submitPropertyClaim(
  token: string,
  body: {
    label: string;
    address: string;
    branchId: string;
    waterCustomerNumber?: string;
    note?: string;
  },
) {
  return apiRequest<PropertyClaim>("/property-claims", {
    method: "POST",
    token,
    body,
  });
}

export function startTelegramChallenge(phoneNumber: string) {
  return apiRequest<{
    id: string;
    expiresAt: string;
    delivery: string;
    devCode?: string | null;
  }>("/auth/telegram/challenges", {
    method: "POST",
    body: { phoneNumber },
  });
}

export function verifyTelegramChallenge(
  id: string,
  code: string,
  token?: string | null,
) {
  return apiRequest<{
    verified: boolean;
    phoneNumber: string;
    boundToAccount: boolean;
    next: string;
  }>(`/auth/telegram/challenges/${encodeURIComponent(id)}/verify`, {
    method: "POST",
    token,
    body: { code },
  });
}
