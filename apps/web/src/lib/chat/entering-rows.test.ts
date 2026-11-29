// @vitest-environment jsdom
import { act, createElement } from "react";
import type { Root } from "react-dom/client";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useEnteringRows } from "./entering-rows";

let root: Root;
let latest: ReadonlySet<string>;

function Probe({ ids, atEnd }: { ids: string[]; atEnd: boolean }) {
  latest = useEnteringRows(ids, atEnd);
  return null;
}
const render = (ids: string[], atEnd = true) =>
  act(() => root.render(createElement(Probe, { ids, atEnd })));

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  root = createRoot(document.createElement("div"));
});
afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllGlobals();
});

it("marks only rows that arrive at the end after the first render, and only the latest batch", () => {
  render(["a", "b"]);
  expect([...latest]).toEqual([]);
  render(["a", "b", "c"]);
  expect([...latest]).toEqual(["c"]);
  render(["a", "b", "c", "d"]);
  expect([...latest]).toEqual(["d"]);
});

it("skips older rows loaded above, large batches and arrivals while scrolled away", () => {
  render(["c", "d"]);
  render(["a", "b", "c", "d"]);
  expect([...latest]).toEqual([]);
  render(["a", "b", "c", "d", "e", "f", "g"]);
  expect([...latest]).toEqual([]);
  render(["a", "b", "c", "d", "e", "f", "g", "h"], false);
  expect([...latest]).toEqual([]);
});

it("does not animate a stored row that replaces a pending send or the live reply", () => {
  render(["a"]);
  render(["a", "pending:1"]);
  expect([...latest]).toEqual(["pending:1"]);
  render(["a", "m2"]);
  expect([...latest]).toEqual([]);
  render(["a", "m2", "progress:run"]);
  expect([...latest]).toEqual(["progress:run"]);
  render(["a", "m2", "m3"]);
  expect([...latest]).toEqual([]);
});
