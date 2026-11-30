// @vitest-environment jsdom

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { onTouchLongPress } from "./long-press";

let bubble: HTMLDivElement;
let text: HTMLParagraphElement;
let link: HTMLAnchorElement;
let stop: () => void;
const onLongPress = vi.fn();

function pointer(type: string, target: Element, init: PointerEventInit = {}) {
  // jsdom has no PointerEvent; the listener only reads these fields.
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, ...init });
  Object.assign(event, { pointerType: init.pointerType ?? "touch", isPrimary: true });
  target.dispatchEvent(event);
  return event;
}

beforeEach(() => {
  vi.useFakeTimers();
  bubble = document.createElement("div");
  text = document.createElement("p");
  text.textContent = "Answer text";
  link = document.createElement("a");
  link.href = "https://example.com";
  bubble.append(text, link);
  document.body.appendChild(bubble);
  stop = onTouchLongPress(bubble, onLongPress);
});

afterEach(() => {
  stop();
  bubble.remove();
  document.getSelection()?.removeAllRanges();
  onLongPress.mockClear();
  vi.useRealTimers();
});

it("reports where a finger rested on the content", () => {
  pointer("pointerdown", text, { clientX: 12, clientY: 34 });
  expect(bubble.classList.contains("select-none")).toBe(true);
  vi.advanceTimersByTime(499);
  expect(onLongPress).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(onLongPress).toHaveBeenCalledExactlyOnceWith({ x: 12, y: 34 });

  pointer("pointerup", text);
  expect(bubble.classList.contains("select-none")).toBe(false);
});

it("cancels the tap of the finger lifting after a long press only", () => {
  pointer("pointerdown", text);
  pointer("pointerup", text);
  expect(pointer("touchend", text).defaultPrevented).toBe(false);

  pointer("pointerdown", text);
  vi.advanceTimersByTime(500);
  pointer("pointerup", text);
  expect(pointer("touchend", text).defaultPrevented).toBe(true);
  expect(pointer("touchend", text).defaultPrevented).toBe(false);
});

it("ignores a tap, a scroll and a mouse press", () => {
  pointer("pointerdown", text);
  pointer("pointerup", text);
  vi.advanceTimersByTime(500);

  pointer("pointerdown", text, { clientX: 0, clientY: 0 });
  pointer("pointermove", text, { clientX: 0, clientY: 11 });
  vi.advanceTimersByTime(500);

  pointer("pointerdown", text, { pointerType: "mouse" });
  vi.advanceTimersByTime(500);

  expect(onLongPress).not.toHaveBeenCalled();
});

it("leaves links and an existing text selection to the browser", () => {
  pointer("pointerdown", link);
  vi.advanceTimersByTime(500);

  document.getSelection()?.selectAllChildren(text);
  pointer("pointerdown", text);
  expect(bubble.classList.contains("select-none")).toBe(false);
  vi.advanceTimersByTime(500);

  expect(onLongPress).not.toHaveBeenCalled();
});

it("takes the browser's context menu request as the long press", () => {
  pointer("pointerdown", text, { clientX: 5, clientY: 6 });
  const request = pointer("contextmenu", text);
  expect(request.defaultPrevented).toBe(true);
  expect(onLongPress).toHaveBeenCalledExactlyOnceWith({ x: 5, y: 6 });
  vi.advanceTimersByTime(500);
  expect(onLongPress).toHaveBeenCalledTimes(1);

  pointer("pointerup", text);
  expect(pointer("contextmenu", text).defaultPrevented).toBe(false);
});

it("opens at the pointer on a right click with a mouse where hover does not work", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  pointer("pointerdown", text, { pointerType: "mouse" });
  const request = pointer("contextmenu", text, { clientX: 8, clientY: 9 });
  expect(request.defaultPrevented).toBe(true);
  expect(onLongPress).toHaveBeenCalledExactlyOnceWith({ x: 8, y: 9 });

  onLongPress.mockClear();
  pointer("pointerup", text, { pointerType: "mouse" });
  pointer("pointerdown", link, { pointerType: "mouse" });
  expect(pointer("contextmenu", link).defaultPrevented).toBe(false);
  expect(onLongPress).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

it("keeps the browser's menu on a right click where hover works", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  pointer("pointerdown", text, { pointerType: "mouse" });
  expect(pointer("contextmenu", text).defaultPrevented).toBe(false);
  expect(onLongPress).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});
