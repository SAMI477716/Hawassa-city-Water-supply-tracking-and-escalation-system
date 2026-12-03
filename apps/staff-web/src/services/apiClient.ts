import type { ApiProblem, StaffAccount } from "@/types";

export class ApiClientError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() ?? "";
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");
export const isApiConfigured = API_BASE_URL.length > 0;

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  if (!isApiConfigured) {
    throw new ApiClientError(
      "VITE_API_BASE_URL is not configured. Running in local demo mode.",
      0,
      "api_not_configured",
    );
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  if (!response.ok) {
    let problem: ApiProblem | undefined;
    try {
      problem = (await response.json()) as ApiProblem;
    } catch {
      problem = undefined;
    }
    throw new ApiClientError(
      problem?.detail ??
        problem?.title ??
        `Request failed with status ${response.status}`,
      response.status,
      problem?.code,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function verifyStaffAccount(
  token: string,
): Promise<StaffAccount> {
  const account = await apiRequest<StaffAccount>("/me", { token });
  if (account.kind !== "staff" || !account.roleCode) {
    throw new ApiClientError(
      "This Clerk account is not authorized for staff access.",
      403,
      "staff_role_required",
    );
  }
  return account;
}
