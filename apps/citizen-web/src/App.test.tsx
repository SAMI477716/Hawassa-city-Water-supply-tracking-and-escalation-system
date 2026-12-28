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

it("places citizen notifications in the top-right header", async () => {
  globalThis.sessionStorage?.setItem("hawassa-signed-in", "true");
  const { App } = await import("./App");
  const { container } = render(
    <MemoryRouter initialEntries={["/home"]}>
      <App />
    </MemoryRouter>,
  );
  const view = within(container);
  const header = container.querySelector(".portal-shell .workspace > header");
  expect(header).toBeTruthy();
  expect(
    within(header as HTMLElement).getByRole("link", { name: /notifications/i }),
  ).toHaveAttribute("href", "/notifications");
  expect(view.getAllByRole("link", { name: /notifications/i }).length).toBeGreaterThan(1);
});

it("keeps citizen login copy beside the sign-in panel", async () => {
  const { App } = await import("./App");
  const { container } = render(
    <MemoryRouter initialEntries={["/sign-in"]}>
      <App />
    </MemoryRouter>,
  );
  const view = within(container);
  expect(container.querySelector(".login-stage")).toBeTruthy();
  expect(view.getByText(/hawassa water · citizen portal/i)).toBeInTheDocument();
  expect(
    view.getByRole("heading", { name: /every request matters/i }),
  ).toBeInTheDocument();
});

it("attaches citizen settings to the left of the workspace", async () => {
  globalThis.sessionStorage?.setItem("hawassa-signed-in", "true");
  const { App } = await import("./App");
  const { container } = render(
    <MemoryRouter initialEntries={["/settings"]}>
      <App />
    </MemoryRouter>,
  );
  const view = within(container);
  expect(await view.findByRole("heading", { name: /manage profile/i })).toBeInTheDocument();
  expect(container.querySelector(".settings-panel")).toBeTruthy();
  expect(container.querySelector(".narrow-card")).toBeNull();
});
