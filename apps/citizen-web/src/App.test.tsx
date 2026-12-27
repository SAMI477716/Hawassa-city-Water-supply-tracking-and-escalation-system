import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.stubEnv("VITE_CLERK_PUBLISHABLE_KEY", "");
  vi.stubEnv("VITE_API_BASE_URL", "");
  vi.resetModules();
});

afterEach(() => {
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
