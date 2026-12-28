import { afterEach, describe, expect, it, vi } from "vitest";
import type { ApiClientError } from "./apiClient";

describe("citizenApi", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("throws api_not_configured when VITE_API_BASE_URL is empty", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "");
    vi.resetModules();
    const { getMe } = await import("./citizenApi");
    await expect(getMe("test-token")).rejects.toMatchObject({
      name: "ApiClientError",
      code: "api_not_configured",
      status: 0,
    });
  });

  it("sends Bearer token to /me, /households, and /me/preferences", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:5080/api/v1");
    vi.resetModules();

    const { getMe, onboardHousehold, updateLocalePreference } = await import(
      "./citizenApi"
    );

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "acc-1",
            displayName: "Abebe Kebede",
            kind: "citizen",
            preferredLocale: "en",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ householdId: "hh-1", accountId: "acc-1" }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ preferredLocale: "am" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    vi.stubGlobal("fetch", fetchMock);

    const me = await getMe("jwt-123");
    expect(me.displayName).toBe("Abebe Kebede");
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "http://localhost:5080/api/v1/me",
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({ Authorization: "Bearer jwt-123" }),
      }),
    );

    const onboarded = await onboardHousehold("jwt-123", {
      displayName: "  Abebe Kebede  ",
      locale: "en",
    });
    expect(onboarded).toEqual({ householdId: "hh-1", accountId: "acc-1" });

    const pref = await updateLocalePreference("jwt-123", "am");
    expect(pref).toEqual({ preferredLocale: "am" });
  });

  it("maps properties, cases, case detail, notifications, and sends Idempotency-Key", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:5080/api/v1");
    vi.resetModules();

    const {
      listProperties,
      listCases,
      getCaseDetail,
      submitCase,
      submitEscalation,
      listNotifications,
      markNotificationRead,
    } = await import("./citizenApi");

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: "prop-1",
              householdId: "hh-1",
              branchId: "10000000-0000-0000-0000-000000000001",
              label: "Primary home",
              address: "Dato Odahe",
              waterCustomerNumber: "DO-10482",
            },
          ]),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            items: [
              {
                id: "c-1",
                reference: "HWS-2026-0001",
                kind: "service_request",
                categoryCode: "new_connection",
                propertyId: "prop-1",
                branchId: "10000000-0000-0000-0000-000000000001",
                status: "submitted",
                submittedAt: "2026-12-02T10:00:00Z",
                version: 1,
              },
            ],
            page: 1,
            pageSize: 50,
            total: 1,
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            case: {
              id: "c-1",
              reference: "HWS-2026-0001",
              kind: "service_request",
              categoryCode: "new_connection",
              propertyId: "prop-1",
              branchId: "10000000-0000-0000-0000-000000000001",
              status: "submitted",
              submittedAt: "2026-12-02T10:00:00Z",
              version: 1,
            },
            description: "Need a new water meter.",
            timeline: [
              {
                id: "t-1",
                type: "status",
                status: "submitted",
                note: "Application received.",
                visibility: "citizen",
                createdAt: "2026-12-02T10:00:00Z",
              },
            ],
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "c-2",
            reference: "HWS-2026-0002",
            kind: "service_request",
            categoryCode: "meter_inspection",
            propertyId: "prop-1",
            branchId: "10000000-0000-0000-0000-000000000001",
            status: "submitted",
            submittedAt: "2026-12-02T10:05:00Z",
            version: 1,
          }),
          { status: 201 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: "esc-1", status: "pending_review" }), {
          status: 201,
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: "n-1",
              recipientAccountId: "acc-1",
              eventType: "case_submitted",
              title: "Submission received",
              body: "HWS-2026-0002 was submitted.",
              createdAt: "2026-12-02T10:05:00Z",
              readAt: null,
            },
          ]),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    vi.stubGlobal("fetch", fetchMock);

    const properties = await listProperties("jwt-123");
    expect(properties[0].customerNumber).toBe("DO-10482");
    expect(properties[0].branchCode).toBe("DO");

    const cases = await listCases("jwt-123", properties);
    expect(cases[0].propertyLabel).toBe("Primary home");

    const detail = await getCaseDetail("jwt-123", "HWS-2026-0001", properties);
    expect(detail.description).toBe("Need a new water meter.");
    expect(detail.timeline).toHaveLength(1);

    const created = await submitCase(
      "jwt-123",
      {
        kind: "service_request",
        categoryCode: "meter_inspection",
        propertyId: "prop-1",
        description: "Check leaking meter.",
      },
      "idem-key-1",
      properties,
    );
    expect(created.reference).toBe("HWS-2026-0002");
    expect(fetchMock).toHaveBeenNthCalledWith(
      4,
      "http://localhost:5080/api/v1/cases",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          "Idempotency-Key": "idem-key-1",
          Authorization: "Bearer jwt-123",
        }),
      }),
    );

    const esc = await submitEscalation(
      "jwt-123",
      "HWS-2026-0001",
      "Delayed for over two weeks.",
    );
    expect(esc.id).toBe("esc-1");

    const notes = await listNotifications("jwt-123");
    expect(notes[0].read).toBe(false);

    await markNotificationRead("jwt-123", "n-1");
    expect(fetchMock).toHaveBeenNthCalledWith(
      7,
      "http://localhost:5080/api/v1/notifications/n-1",
      expect.objectContaining({ method: "PATCH" }),
    );
  });

  it("maps the older catalog DTO that only has nameKey", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:5080/api/v1");
    vi.resetModules();
    const { mapCategory } = await import("./citizenApi");
    const mapped = mapCategory({
      code: "new_connection",
      kind: "service_request",
      nameKey: "category.new_connection",
      active: true,
    });
    expect(mapped.name.en).toBe("New water connection");
    expect(mapped.description.en.length).toBeGreaterThan(0);
    expect(mapped.icon).toBe("home");
  });

  it("parses 403 account_not_onboarded into ApiClientError", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:5080/api/v1");
    vi.resetModules();
    const { getMe } = await import("./citizenApi");
    const { ApiClientError: FreshError } = await import("./apiClient");

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            title: "Forbidden",
            status: 403,
            code: "account_not_onboarded",
            detail: "This Clerk identity is not linked to a local account.",
          }),
          {
            status: 403,
            headers: { "Content-Type": "application/problem+json" },
          },
        ),
      ),
    );

    try {
      await getMe("jwt-new");
      expect.unreachable("Expected ApiClientError");
    } catch (error) {
      expect(error).toBeInstanceOf(FreshError);
      const err = error as ApiClientError;
      expect(err.status).toBe(403);
      expect(err.code).toBe("account_not_onboarded");
    }
  });
});
