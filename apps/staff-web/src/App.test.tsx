import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.stubEnv("VITE_CLERK_PUBLISHABLE_KEY", "");
  vi.stubEnv("VITE_API_BASE_URL", "");
  vi.resetModules();
  globalThis.localStorage?.removeItem("hawassa-staff-sidebar-collapsed");
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

it("renders the branch dashboard", async () => {
  const { App } = await import("./App");
  const { container } = render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <App />
    </MemoryRouter>,
  );
  expect(
    await within(container).findByRole("heading", {
      name: /customer service dashboard/i,
    }),
  ).toBeInTheDocument();
});

it("collapses the staff sidebar to icons", async () => {
  const { App } = await import("./App");
  const { container } = render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <App />
    </MemoryRouter>,
  );
  const view = within(container);
  const toggle = await view.findByRole("button", { name: /collapse sidebar/i });
  expect(container.querySelector(".staff-shell")).not.toHaveClass("collapsed");
  fireEvent.click(toggle);
  expect(container.querySelector(".staff-shell")).toHaveClass("collapsed");
  expect(view.getByRole("button", { name: /expand sidebar/i })).toBeInTheDocument();
});
