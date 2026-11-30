const LONG_PRESS_MS = 500;
const MOVE_TOLERANCE_PX = 10;
// A long press on these keeps its own behavior, such as a link's preview.
const INTERACTIVE =
  "a, button, input, textarea, select, summary, video, audio, [role='button'], [contenteditable='true']";

export type PressPoint = { x: number; y: number };

/**
 * Calls `onLongPress` when a finger rests on `element`'s content. Presses on links and
 * controls, and presses while text in the element is selected, are left to the browser.
 * On a device whose primary input is touch, a right click with a mouse opens it too.
 * Returns the function that stops listening.
 */
export function onTouchLongPress(
  element: HTMLElement,
  onLongPress: (point: PressPoint) => void,
): () => void {
  let point: PressPoint | null = null;
  let timer: number | undefined;
  let pointerType = "";

  function fire() {
    if (timer === undefined || !point) return;
    window.clearTimeout(timer);
    timer = undefined;
    // Lifting the finger is not a tap: without this the browser's mouse events for it
    // land outside whatever the long press opened and close it again.
    element.addEventListener("touchend", cancelTap, { once: true });
    onLongPress(point);
  }
  function cancelTap(event: TouchEvent) {
    event.preventDefault();
  }
  function end() {
    window.clearTimeout(timer);
    timer = undefined;
    point = null;
    element.classList.remove("select-none");
  }
  function down(event: PointerEvent) {
    end();
    element.removeEventListener("touchend", cancelTap);
    pointerType = event.pointerType;
    if (event.pointerType !== "touch" || !event.isPrimary || !pressable(event.target)) return;
    point = { x: event.clientX, y: event.clientY };
    // The same press would otherwise also start a text selection.
    element.classList.add("select-none");
    timer = window.setTimeout(fire, LONG_PRESS_MS);
  }
  function pressable(target: EventTarget | null) {
    if (!(target instanceof Element) || target === element || target.closest(INTERACTIVE))
      return false;
    const selection = document.getSelection();
    return !(
      selection &&
      !selection.isCollapsed &&
      selection.getRangeAt(0).intersectsNode(element)
    );
  }
  function move(event: PointerEvent) {
    if (!point || timer === undefined) return;
    if (Math.hypot(event.clientX - point.x, event.clientY - point.y) > MOVE_TOLERANCE_PX) end();
  }
  // Android reports a long press as a context menu request, with its own timing.
  function contextMenu(event: MouseEvent) {
    if (point) {
      event.preventDefault();
      fire();
      return;
    }
    // Where hover works the rail is there and the browser's menu stays; on a touch-first
    // device a mouse has no rail to reach the actions with.
    if (
      pointerType !== "mouse" ||
      window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ||
      !pressable(event.target)
    )
      return;
    event.preventDefault();
    onLongPress({ x: event.clientX, y: event.clientY });
  }

  element.addEventListener("pointerdown", down);
  element.addEventListener("pointermove", move);
  element.addEventListener("pointerup", end);
  element.addEventListener("pointercancel", end);
  element.addEventListener("contextmenu", contextMenu);
  return () => {
    end();
    element.removeEventListener("touchend", cancelTap);
    element.removeEventListener("pointerdown", down);
    element.removeEventListener("pointermove", move);
    element.removeEventListener("pointerup", end);
    element.removeEventListener("pointercancel", end);
    element.removeEventListener("contextmenu", contextMenu);
  };
}
