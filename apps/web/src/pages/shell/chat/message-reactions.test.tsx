// @vitest-environment jsdom
import { act } from "react";
import type { Root } from "react-dom/client";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MessageReactions } from "./message-reactions";

let container: HTMLDivElement;
let root: Root;

const show = (reactions: Map<string, number>) =>
  act(() => root.render(<MessageReactions reactions={reactions} align="start" />));
const pills = () =>
  [...container.querySelectorAll("[data-reaction-motion], .rk-reaction")].map((node) => ({
    text: node.textContent,
    motion: node.getAttribute("data-reaction-motion"),
  }));

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllGlobals();
});

it("leaves pills present on first render still, pops new ones and bumps a growing count", () => {
  show(new Map([["👍", 1]]));
  expect(pills()).toEqual([{ text: "👍", motion: null }]);
  show(
    new Map([
      ["👍", 1],
      ["🎉", 1],
    ]),
  );
  expect(pills()).toEqual([
    { text: "👍", motion: null },
    { text: "🎉", motion: "pop" },
  ]);
  show(
    new Map([
      ["👍", 2],
      ["🎉", 1],
    ]),
  );
  expect(pills()[0]).toEqual({ text: "👍 2", motion: "bump" });
});

it("does not keep or animate a removed pill, and restarts a bump when the count grows again", () => {
  show(
    new Map([
      ["👍", 1],
      ["🎉", 1],
    ]),
  );
  show(new Map([["🎉", 1]]));
  expect(pills()).toEqual([{ text: "🎉", motion: null }]);
  show(new Map([["🎉", 2]]));
  const first = container.querySelector(".rk-reaction");
  show(new Map([["🎉", 3]]));
  expect(container.querySelector(".rk-reaction")).not.toBe(first);
  expect(pills()).toEqual([{ text: "🎉 3", motion: "bump" }]);
});
