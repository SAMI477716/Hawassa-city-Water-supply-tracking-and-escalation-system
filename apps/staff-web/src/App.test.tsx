import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.stubEnv("VITE_CLERK_PUBLISHABLE_KEY", "");
  vi.stubEnv("VITE_API_BASE_URL", "");
  vi.resetModules();
  globalThis.localStorage?.removeItem("hawassa-staff-sidebar-collapsed");
  globalThis.localStorage?.removeItem("hawassa-water-demo-v1");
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

it("keeps staff login copy beside the sign-in panel", async () => {
  const { App } = await import("./App");
  const { container } = render(
    <MemoryRouter initialEntries={["/sign-in"]}>
      <App />
    </MemoryRouter>,
  );
  const view = within(container);
  expect(container.querySelector(".login-stage")).toBeTruthy();
  expect(view.getByText(/hawassa water · staff portal/i)).toBeInTheDocument();
  expect(view.getByRole("heading", { name: /every request matters/i })).toBeInTheDocument();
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

it("confirms a staff action and lets a timeline message be edited", async () => {
  const { App } = await import("./App");
  const { container } = render(
    <MemoryRouter initialEntries={["/csh/cases/CMP-DO-0032"]}>
      <App />
    </MemoryRouter>,
  );
  const view = within(container);
  expect(await view.findByRole("heading", { name: "CMP-DO-0032" })).toBeInTheDocument();
  fireEvent.change(view.getByPlaceholderText(/example:/i), {
    target: { value: "Surveyor will visit tomorrow morning." },
  });
  fireEvent.click(view.getByRole("button", { name: /send citizen update/i }));
  expect(await view.findByText(/you published an update/i)).toBeInTheDocument();
  expect(view.getAllByText(/surveyor will visit tomorrow morning/i).length).toBeGreaterThan(0);

  fireEvent.click(view.getAllByRole("button", { name: /edit message/i })[0]);
  fireEvent.change(view.getByDisplayValue(/branch review started/i), {
    target: { value: "Branch review started. Documents look complete." },
  });
  fireEvent.click(view.getByRole("button", { name: /save correction/i }));
  expect(await view.findByText(/you corrected a posted message/i)).toBeInTheDocument();
  expect(view.getAllByText(/documents look complete/i).length).toBeGreaterThan(0);
});

it("tells CSH that TSH will assign the matching technician after accept", async () => {
  const { App } = await import("./App");
  const { container } = render(
    <MemoryRouter initialEntries={["/csh/cases/HWS-2026-0097"]}>
      <App />
    </MemoryRouter>,
  );
  const view = within(container);
  expect(await view.findByRole("heading", { name: "HWS-2026-0097" })).toBeInTheDocument();
  expect(view.getByText(/TSH will assign a surveyor/i)).toBeInTheDocument();
});

it("does not show a 404 error on property claims in demo mode", async () => {
  const { App } = await import("./App");
  const { container } = render(
    <MemoryRouter initialEntries={["/csh/property-claims"]}>
      <App />
    </MemoryRouter>,
  );
  const view = within(container);
  expect(await view.findByRole("heading", { name: /property claims/i })).toBeInTheDocument();
  expect(view.queryByText(/request failed with status 404/i)).not.toBeInTheDocument();
  expect(view.getByText(/live api required/i)).toBeInTheDocument();
});
