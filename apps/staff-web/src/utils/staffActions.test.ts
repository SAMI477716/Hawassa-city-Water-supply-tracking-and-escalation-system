import { describe, expect, it } from "vitest";
import {
  actionGroups,
  actionLabel,
  noteForAction,
  successForAction,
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
  });
});
