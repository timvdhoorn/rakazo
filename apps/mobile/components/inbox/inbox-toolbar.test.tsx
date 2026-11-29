import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import { InboxToolbar } from "./inbox-toolbar";

type Props = Record<string, unknown>;
const seen = vi.hoisted(() => ({ buttons: [] as Props[], pills: [] as Props[], push: vi.fn() }));

vi.mock("@lingui/react/macro", () => ({
  useLingui: () => ({ t: (s: TemplateStringsArray) => s.join("") }),
}));
vi.mock("expo-router", () => {
  const Toolbar = ({ children }: { children: ReactNode }) => <>{children}</>;
  Toolbar.View = Toolbar;
  Toolbar.Spacer = () => null;
  Toolbar.Button = (props: Props) => {
    seen.buttons.push(props);
    return null;
  };
  return { Stack: { Toolbar }, useRouter: () => ({ push: seen.push }) };
});
vi.mock("react-native", () => ({
  Pressable: (props: Props & { children?: ReactNode }) => {
    seen.pills.push(props);
    return <>{props.children}</>;
  },
  Text: "span",
}));
vi.mock("../../lib/native/native", () => ({
  useMobileTokens: () => ({ faintForeground: "#999" }),
}));
vi.mock("../native/native-symbol", () => ({ NativeSymbol: () => null }));

beforeEach(() => {
  seen.buttons = [];
  seen.pills = [];
  seen.push.mockClear();
});

const press = (props: Props) => (props.onPress as () => void)();

it("opens search from the pill and the other screens from the buttons", () => {
  renderToStaticMarkup(<InboxToolbar paneWidth={400} />);
  press(seen.pills[0] as Props);
  seen.buttons.forEach(press);
  expect(seen.push.mock.calls.map(([path]) => path)).toEqual([
    "/search",
    "/integrations",
    "/account",
  ]);
});

it("ignores touches without dimming anything while the inbox is not focused", () => {
  renderToStaticMarkup(<InboxToolbar disabled paneWidth={400} />);
  expect(seen.pills[0]).toMatchObject({ pointerEvents: "none" });
  expect(seen.pills[0]).not.toHaveProperty("disabled");
  for (const button of seen.buttons) {
    expect(button).not.toHaveProperty("disabled");
    press(button);
  }
  expect(seen.push).not.toHaveBeenCalled();
});

it("sizes the pill from the pane, so a narrow pane gives a narrow pill", () => {
  const widthFor = (paneWidth: number) => {
    seen.pills = [];
    renderToStaticMarkup(<InboxToolbar paneWidth={paneWidth} />);
    return ((seen.pills[0] as Props).style as { width: number }).width;
  };
  expect(widthFor(400)).toBe(400 - 136);
  expect(widthFor(320)).toBe(320 - 136);
  expect(widthFor(0)).toBe(120);
});
