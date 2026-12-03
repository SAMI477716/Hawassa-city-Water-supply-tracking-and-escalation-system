import { afterEach, describe, expect, it, vi } from "vitest";

describe("staffApi & staff authorization", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("rejects citizen accounts in verifyStaffAccount", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:5080/api/v1");
    vi.resetModules();
    const { verifyStaffAccount } = await import("./apiClient");

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "acc-citizen",
            displayName: "SAMI Zee",
            kind: "citizen",
            preferredLocale: "en",
            branchId: null,
            roleCode: null,
          }),
          { status: 200 },
        ),
      ),
    );

    await expect(verifyStaffAccount("citizen-jwt")).rejects.toMatchObject({
      status: 403,
      code: "staff_role_required",
    });
  });

  it("accepts staff accounts and loads branch cases and escalations", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:5080/api/v1");
    vi.resetModules();
    const { verifyStaffAccount } = await import("./apiClient");
    const { listStaffCases, listStaffEscalations, performStaffCaseAction } =
      await import("./staffApi");

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "acc-staff",
            displayName: "Bekele Tesfaye",
            kind: "staff",
            preferredLocale: "en",
            branchId: "10000000-0000-0000-0000-000000000001",
            roleCode: "customer_service_head",
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: "case-1",
              reference: "HWS-2026-0001",
              kind: "service_request",
              categoryCode: "new_connection",
              propertyId: "prop-1",
              branchId: "10000000-0000-0000-0000-000000000001",
              status: "submitted",
              submittedAt: "2026-12-02T10:00:00Z",
              version: 1,
            },
          ]),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: "esc-1",
              reference: "HWS-2026-0001",
              reason: "Delayed review",
              status: "pending_review",
              createdAt: "2026-12-02T11:00:00Z",
              reviewerId: null,
            },
          ]),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            case: {
              id: "case-1",
              reference: "HWS-2026-0001",
              kind: "service_request",
              categoryCode: "new_connection",
              propertyId: "prop-1",
              branchId: "10000000-0000-0000-0000-000000000001",
              status: "under_review",
              submittedAt: "2026-12-02T10:00:00Z",
              version: 2,
            },
            description: "Need connection",
            timeline: [],
          }),
          { status: 200 },
        ),
      );

    vi.stubGlobal("fetch", fetchMock);

    const account = await verifyStaffAccount("staff-jwt");
    expect(account.roleCode).toBe("customer_service_head");

    const cases = await listStaffCases("staff-jwt");
    expect(cases).toHaveLength(1);
    expect(cases[0].reference).toBe("HWS-2026-0001");

    const escalations = await listStaffEscalations("staff-jwt");
    expect(escalations[0].caseReference).toBe("HWS-2026-0001");

    const updated = await performStaffCaseAction("staff-jwt", "HWS-2026-0001", {
      action: "accept",
      expectedVersion: 1,
      note: "Accepted for review.",
    });
    expect(updated.status).toBe("under_review");
    expect(updated.version).toBe(2);
  });
});
