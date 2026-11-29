// @vitest-environment jsdom
import type { ThreadMessage } from "@rakazo/contracts";
import { act, createElement } from "react";
import type { Root } from "react-dom/client";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useUnseenReplies } from "./use-unseen-replies";

let root: Root;
let count = -1;

function Probe({ messages, atEnd }: { messages: ThreadMessage[]; atEnd: boolean }) {
  count = useUnseenReplies(messages, atEnd);
  return null;
}
const show = (messages: ThreadMessage[], atEnd: boolean) =>
  act(() => root.render(createElement(Probe, { messages, atEnd })));

function message(seq: number, role: "user" | "bot" = "bot", id = `m${seq}`): ThreadMessage {
  return { id, threadId: "t", seq, role, createdAt: "", blocks: [{ kind: "text", text: "hi" }] };
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  root = createRoot(document.createElement("div"));
});
afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllGlobals();
});

it("counts bot replies that arrive while scrolled away and clears at the end", () => {
  const first = [message(1), message(2)];
  show(first, false);
  expect(count).toBe(0);
  const more = [...first, message(3), message(4, "user"), message(5)];
  show(more, false);
  expect(count).toBe(2);
  show([...more, message(6)], false);
  expect(count).toBe(3);
  show([...more, message(6)], true);
  expect(count).toBe(0);
});

it("ignores replies that arrive at the end, streaming progress and older rows", () => {
  show([message(5)], true);
  show([message(5), message(6)], true);
  expect(count).toBe(0);
  show([message(5), message(6)], false);
  show([message(1), message(5), message(6)], false);
  expect(count).toBe(0);
  show([message(1), message(5), message(6), message(7, "bot", "progress:run")], false);
  expect(count).toBe(0);
});
