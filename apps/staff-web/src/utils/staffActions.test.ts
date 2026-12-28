import { describe, expect, it } from "vitest";
import {
  actionGroups,
  actionLabel,
  noteForAction,
  successForAction,
  technicianRoleForCase,
  tshAssignMessage,
  validateActionNote,
} from "./staffActions";

describe("staffActions", () => {
  it("uses a suggested accept message when the box is empty", () => {
    expect(noteForAction("accept", "  ")).toMatch(/accepted/i);
    expect(validateActionNote("accept", "")).toBe("");
  });

  it("requires a reason before reject", () => {
    expect(validateActionNote("reject", "short")).toMatch(/citizen/i);
    expect(validateActionNote("reject", "Not eligible for this service.")).toBe("");
  });

  it("groups buttons and names the success title", () => {
    const groups = actionGroups(["accept", "reject", "publish_update"]);
    expect(groups.map((group) => group.key)).toEqual(["review", "update"]);
    expect(actionLabel("accept")).toBe("Accept request");
    expect(successForAction("accept", "Your request was accepted.", "under_review").title).toBe(
      "You accepted this request",
    );
    expect(
      successForAction("accept", "Your request was accepted.", "under_review", "plumber").body,
    ).toMatch(/TSH will assign a plumber/i);
  });

  it("names plumber or surveyor from the case category for CSH", () => {
    expect(technicianRoleForCase({ categoryCode: "meter_replacement" })).toBe("plumber");
    expect(technicianRoleForCase({ categoryCode: "new_connection" })).toBe("surveyor");
    expect(technicianRoleForCase({ categoryCode: "new_sewerage_connection" })).toBe("surveyor");
    expect(technicianRoleForCase({ categoryCode: "sewerage_blockage" })).toBe("plumber");
    expect(technicianRoleForCase({ categoryCode: "service_delay" })).toBe("technician");
    expect(
      technicianRoleForCase(
        { categoryCode: "service_delay", relatedRequestReference: "HWS-1" },
        [{ reference: "HWS-1", categoryCode: "meter_inspection" }],
      ),
    ).toBe("surveyor");
    expect(tshAssignMessage("surveyor")).toBe("TSH will assign a surveyor.");
  });
});
