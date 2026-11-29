// @vitest-environment jsdom

import type { ReactNode } from "react";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { PressScale } from "./press-scale";

const motion = vi.hoisted(() => ({
  reduced: false,
  timings: [] as Array<{ to: number; duration: number }>,
}));

vi.mock("react-native-reanimated", async () => {
  const { createElement } = await import("react");
  return {
    default: {
      View: (props: Record<string, unknown> & { children?: ReactNode }) =>
        createElement("div", {
          onTouchStart: props.onTouchStart,
          onTouchEnd: props.onTouchEnd,
          onTouchCancel: props.onTouchCancel,
        }),
    },
    Easing: { out: () => undefined, ease: undefined },
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => motion.reduced,
    useSharedValue: (value: number) => ({ value }),
    withTiming: (to: number, config: { duration: number }) => {
      motion.timings.push({ to, duration: config.duration });
      return to;
    },
  };
});

function touch(host: HTMLElement, type: "touchstart" | "touchend" | "touchcancel") {
  act(() => {
    host.firstElementChild?.dispatchEvent(new Event(type, { bubbles: true }));
  });
}

it.each([false, true])("scales to 95% while touched, reduced motion %s", async (reduced) => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  motion.reduced = reduced;
  motion.timings = [];
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  try {
    await act(async () => root.render(createElement(PressScale, null, "+")));
    touch(host, "touchstart");
    touch(host, "touchend");
    touch(host, "touchstart");
    touch(host, "touchcancel");
    expect(motion.timings).toEqual(
      reduced ? [] : [0.95, 1, 0.95, 1].map((to) => ({ to, duration: 120 })),
    );
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
