import { describe, expect, it } from "vitest";
import { hasPermission, homePath, navItems } from "./permissions";

describe("staff permissions", () => {
  it("sends each role to its dashboard home", () => {
    expect(homePath("customer_service_head")).toBe("/csh/dashboard");
    expect(homePath("technical_service_head")).toBe("/tsh/dashboard");
    expect(homePath("surveyor")).toBe("/surveyor/dashboard");
    expect(homePath("plumber")).toBe("/plumber/dashboard");
    expect(homePath("branch_manager")).toBe("/branch-manager/dashboard");
    expect(homePath("system_admin")).toBe("/system-admin/dashboard");
  });

  it("hides operational menus from field staff and admin", () => {
    expect(hasPermission("surveyor", "cases.walkin")).toBe(false);
    expect(hasPermission("plumber", "reports")).toBe(false);
    expect(hasPermission("system_admin", "cases.review")).toBe(false);
    expect(hasPermission("customer_service_head", "cases.walkin")).toBe(true);
    expect(hasPermission("branch_manager", "reports")).toBe(true);
    expect(navItems("surveyor").some((item) => item.label === "Walk-in entry")).toBe(false);
    expect(navItems("customer_service_head").some((item) => item.label === "Walk-in entry")).toBe(true);
    expect(navItems("customer_service_head").some((item) => item.label === "Property claims")).toBe(true);
    expect(navItems("branch_manager").some((item) => item.label === "Property claims")).toBe(true);
    expect(navItems("system_admin").some((item) => item.label === "Service categories")).toBe(true);
  });

  it("uses lucide icon names instead of unicode glyphs", () => {
    expect(navItems("system_admin").every((item) => /^[a-z]+$/.test(item.icon))).toBe(true);
    expect(navItems("customer_service_head").map((item) => item.icon)).toContain("dashboard");
    expect(navItems("surveyor").some((item) => item.label === "Settings")).toBe(true);
  });
});
