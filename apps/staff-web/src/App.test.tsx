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

it("renders the branch dashboard", async () => {
  const { App } = await import("./App");
  render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <App />
    </MemoryRouter>,
  );
  expect(
    await screen.findByRole("heading", { name: /customer service dashboard/i }),
  ).toBeInTheDocument();
});
