import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.stubEnv("VITE_CLERK_PUBLISHABLE_KEY", "");
  vi.stubEnv("VITE_API_BASE_URL", "");
  vi.resetModules();
  globalThis.localStorage?.removeItem("hawassa-citizen-sidebar-collapsed");
  globalThis.sessionStorage?.setItem("hawassa-signed-in", "false");
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

it("renders the citizen service landing page", async () => {
  const { App } = await import("./App");
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
  expect(
    screen.getByRole("heading", {
      level: 1,
      name: "Water services, without the wait.",
    }),
  ).toBeInTheDocument();
  expect(screen.getAllByText(/new water connection/i).length).toBeGreaterThan(0);
  expect(
    screen.getByRole("heading", { name: /sewerage services/i }),
  ).toBeInTheDocument();
  expect(screen.getAllByText(/new sewerage connection/i).length).toBeGreaterThan(
    0,
  );
});

it("collapses the citizen portal sidebar to icons", async () => {
  globalThis.sessionStorage?.setItem("hawassa-signed-in", "true");
  const { App } = await import("./App");
  const { container } = render(
    <MemoryRouter initialEntries={["/home"]}>
      <App />
    </MemoryRouter>,
  );
  const view = within(container);
  const toggle = await view.findByRole("button", { name: /collapse sidebar/i });
  expect(container.querySelector(".portal-shell")).not.toHaveClass("collapsed");
  fireEvent.click(toggle);
  expect(container.querySelector(".portal-shell")).toHaveClass("collapsed");
  expect(view.getByRole("button", { name: /expand sidebar/i })).toBeInTheDocument();
});
