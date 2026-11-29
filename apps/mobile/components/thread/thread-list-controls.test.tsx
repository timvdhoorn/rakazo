// @vitest-environment jsdom

import type { ReactNode } from "react";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { JumpToLatestButton, LoadEarlierButton } from "./thread-list-controls";

vi.mock("@lingui/react/macro", () => ({ useLingui: () => ({ t: String.raw }) }));
vi.mock("../../lib/appearance/appearance", () => ({
  mobileTokens: () => ({ mutedForeground: "#777" }),
}));
vi.mock("../bots/activity-mark", () => ({ ActivityMark: () => null }));
vi.mock("../native/glass-surface", () => ({
  GlassSurface: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock("../native/native-symbol", () => ({ NativeSymbol: () => null }));
vi.mock("./scroll-to-bottom-button", () => ({
  ScrollToBottomButton: ({ accessibilityLabel }: { accessibilityLabel: string }) => (
    <button type="button" aria-label={accessibilityLabel} />
  ),
}));
vi.mock("react-native", () => ({
  ActivityIndicator: ({ accessibilityLabel }: { accessibilityLabel: string }) => (
    <span role="progressbar" aria-label={accessibilityLabel} />
  ),
  StyleSheet: { hairlineWidth: 1 },
  Pressable: ({
    accessibilityLabel,
    accessibilityRole,
    children,
    disabled,
    onPress,
  }: {
    accessibilityLabel?: string;
    accessibilityRole?: string;
    children: ReactNode;
    disabled?: boolean;
    onPress: () => void;
  }) => (
    <button
      type="button"
      role={accessibilityRole}
      aria-label={accessibilityLabel}
      disabled={disabled}
      onClick={onPress}
    >
      {children}
    </button>
  ),
  Text: ({ children }: { children: ReactNode }) => <span>{children}</span>,
  View: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

it.each([false, true])("keeps button semantics and behavior with loading=%s", async (loading) => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const onPress = vi.fn();

  try {
    await act(async () => root.render(<LoadEarlierButton loading={loading} onPress={onPress} />));
    const button = host.querySelector("button");
    expect(button?.getAttribute("role")).toBe("button");
    expect(button?.textContent).toBe("Load earlier messages");
    expect(button?.disabled).toBe(loading);
    expect(host.querySelector('[role="progressbar"]')?.getAttribute("aria-label") ?? null).toBe(
      loading ? "Loading…" : null,
    );

    await act(async () => button?.click());
    expect(onPress).toHaveBeenCalledTimes(loading ? 0 : 1);
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});

it("shows a dismissible New messages pill while newer messages wait", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const onPress = vi.fn();
  const render = (unread: boolean) =>
    act(async () =>
      root.render(
        <JumpToLatestButton bottomInset={0} insetEnd={0} unread={unread} onPress={onPress} />,
      ),
    );
  const button = (label: string) => host.querySelector<HTMLElement>(`[aria-label="${label}"]`);

  try {
    await render(true);
    expect(button("Jump to latest, new messages")?.textContent).toBe("New messages");
    await act(async () => button("Dismiss new messages")?.click());
    expect(button("Dismiss new messages")).toBeNull();
    expect(button("Jump to latest")).not.toBeNull();

    await render(false);
    await render(true);
    expect(button("Jump to latest, new messages")).not.toBeNull();
    await act(async () => button("Jump to latest, new messages")?.click());
    expect(onPress).toHaveBeenCalledTimes(1);
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
