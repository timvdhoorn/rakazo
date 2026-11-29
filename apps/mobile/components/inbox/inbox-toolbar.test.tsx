import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import { InboxToolbar } from "./inbox-toolbar";

type Props = Record<string, unknown>;
const seen = vi.hoisted(() => ({ buttons: [] as Props[], push: vi.fn() }));

vi.mock("@lingui/react/macro", () => ({
  useLingui: () => ({ t: (s: TemplateStringsArray) => s.join("") }),
}));
vi.mock("expo-router", () => {
  const Toolbar = ({ children }: { children: ReactNode }) => <>{children}</>;
  Toolbar.Spacer = () => null;
  Toolbar.Button = (props: Props) => {
    seen.buttons.push(props);
    return null;
  };
  return { Stack: { Toolbar }, useRouter: () => ({ push: seen.push }) };
});

beforeEach(() => {
  seen.buttons = [];
  seen.push.mockClear();
});

const press = (props: Props) => (props.onPress as () => void)();

it("opens integrations and account from the buttons", () => {
  renderToStaticMarkup(<InboxToolbar />);
  seen.buttons.forEach(press);
  expect(seen.push.mock.calls.map(([path]) => path)).toEqual(["/integrations", "/account"]);
});

it("ignores presses without dimming the buttons while the inbox is not focused", () => {
  renderToStaticMarkup(<InboxToolbar disabled />);
  for (const button of seen.buttons) {
    expect(button).not.toHaveProperty("disabled");
    press(button);
  }
  expect(seen.push).not.toHaveBeenCalled();
});
