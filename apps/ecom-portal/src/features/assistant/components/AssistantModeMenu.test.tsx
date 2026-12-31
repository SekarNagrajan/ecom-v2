// Created by Sekar Nagarajan (2026-12-31)
// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

if (typeof globalThis.ResizeObserver === "undefined") {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver =
    ResizeObserverStub as unknown as typeof ResizeObserver;
}

const authState = {
  user: { capabilities: ["BKG", "SQL"] as string[] },
  isAuthenticated: true,
};

vi.mock("@solverminds/auth", () => ({
  useAuthStore: Object.assign(
    (sel: (s: unknown) => unknown) => sel(authState),
    {
      getState: () => authState,
      subscribe: () => () => {},
    },
  ),
}));

vi.mock("@solverminds/shared-ui/hooks", async (orig) => {
  const actual = await (orig() as Promise<Record<string, unknown>>);
  return {
    ...actual,
    useAppConfig: () => ({
      secondaryColor: "#1677ff",
      effectiveThemeMode: "light",
      timezone: "UTC",
      dateFormat: "DD/MM/YYYY",
      timeFormat: "HH:mm",
    }),
  };
});

vi.mock("react-i18next", async (importOriginal) => {
  const actual = await (importOriginal() as Promise<Record<string, unknown>>);
  return {
    ...actual,
    useTranslation: () => ({
      t: (key: string, opts?: Record<string, unknown>) =>
        (opts?.defaultValue as string) ?? key,
      i18n: { language: "en" },
    }),
  };
});

import { AssistantModeMenu } from "./AssistantModeMenu";

afterEach(() => {
  cleanup();
  authState.user.capabilities = ["BKG", "SQL"];
});

describe("AssistantModeMenu", () => {
  it("opens and selects docs mode", async () => {
    const onChange = vi.fn();
    render(<AssistantModeMenu value="assistant" onChange={onChange} />);

    fireEvent.click(screen.getByTestId("assistant-mode-menu"));

    const docs = await screen.findByText("Documents & Tutorials");
    fireEvent.click(docs);

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith("docs");
    });
  });

  it("hides sql when the user lacks SQL capability", async () => {
    authState.user.capabilities = ["BKG"];
    const onChange = vi.fn();
    render(<AssistantModeMenu value="assistant" onChange={onChange} />);

    fireEvent.click(screen.getByTestId("assistant-mode-menu"));

    await screen.findByText("Documents & Tutorials");
    expect(screen.queryByText("SQL Analysis")).toBeNull();
  });

  it("lists sql when the user has SQL capability", async () => {
    authState.user.capabilities = ["BKG", "SQL"];
    render(<AssistantModeMenu value="assistant" onChange={vi.fn()} />);

    fireEvent.click(screen.getByTestId("assistant-mode-menu"));

    expect(await screen.findByText("SQL Analysis")).toBeTruthy();
  });
});
