import { beforeEach, expect, it, vi } from "vitest";

const host = vi.hoisted(() => ({ native: true }));
vi.mock("expo-router", () => ({ useNavigation: () => ({ setOptions: () => {} }) }));
vi.mock("../native/native-controls", () => ({ iosAtLeast: () => host.native }));

const { pageHeaderOptions, pageNativeBar, pageRouteOptions } = await import("./page-header");

const labels = { close: "Close", review: "Review page", share: "Share" };

type Item = { type: string; label: string; icon: { name: string }; onPress: () => void };

function items(ready: boolean) {
  const pressed: string[] = [];
  const options = pageHeaderOptions(ready, labels, {
    onClose: () => pressed.push("close"),
    onReview: () => pressed.push("review"),
    onShare: () => pressed.push("share"),
  });
  const side = (make: unknown) => (make as () => Item[])();
  return {
    pressed,
    options,
    left: side(options.unstable_headerLeftItems),
    right: side(options.unstable_headerRightItems),
  };
}

beforeEach(() => {
  host.native = true;
});

it("gives the bar system items, never custom header views", () => {
  const { left, right, options } = items(true);
  expect(options.headerLeft).toBeUndefined();
  expect(options.headerRight).toBeUndefined();
  expect(left.map((item) => [item.type, item.label, item.icon.name])).toEqual([
    ["button", "Close", "xmark"],
  ]);
  expect(right.map((item) => [item.type, item.label, item.icon.name])).toEqual([
    ["button", "Review page", "bubble"],
    ["button", "Share", "square.and.arrow.up"],
  ]);
});

it("runs each item's own action", () => {
  const { left, right, pressed } = items(true);
  left[0]?.onPress();
  right[0]?.onPress();
  right[1]?.onPress();
  expect(pressed).toEqual(["close", "review", "share"]);
});

it("keeps close alone until the page has loaded", () => {
  const { left, right } = items(false);
  expect(left).toHaveLength(1);
  expect(right).toEqual([]);
});

it("shows a transparent titleless system bar, and none where it is unsupported", () => {
  expect(pageNativeBar()).toBe(true);
  expect(pageRouteOptions()).toMatchObject({
    headerShown: true,
    headerTransparent: true,
    title: "",
    headerBackVisible: false,
  });
  host.native = false;
  expect(pageNativeBar()).toBe(false);
  expect(pageRouteOptions()).toEqual({ headerShown: false });
});
