import type { ListSearchOptions } from "@rakazo/core";
import { listSearch } from "@rakazo/core";
import { useEffect, useEffectEvent, useState } from "react";

/**
 * Calls `callback` once, `ms` after mount. A new `ms` or `restartKey` starts the wait again and
 * `null` cancels it; the latest callback runs, and nothing runs after unmount.
 */
export function useTimeout(callback: () => void, ms: number | null, restartKey?: unknown): void {
  const fire = useEffectEvent(callback);
  useEffect(() => {
    if (ms === null) return;
    const timer = setTimeout(() => fire(), ms);
    return () => clearTimeout(timer);
  }, [ms, restartKey]);
}

/** `Date.now()`, refreshed every `ms` while it is not `null` and at once when it resumes. */
export function useNow(ms: number | null): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (ms === null) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(timer);
  }, [ms]);
  return now;
}

const LABEL_HOLD_MS = 800;

/**
 * A status label that stays on screen for at least `holdMs` before the next one replaces it, so a
 * fast tool call does not flash "Using X" between two "Thinking…" states. While a label is held
 * only the newest one waits, so a label that came and went in the meantime is never shown.
 */
export function useHeldLabel(
  label: string | undefined,
  holdMs = LABEL_HOLD_MS,
): string | undefined {
  const [shown, setShown] = useState({ label, since: Date.now() });
  useEffect(() => {
    if (label === shown.label) return;
    const wait = shown.label === undefined ? 0 : Math.max(0, shown.since + holdMs - Date.now());
    if (wait === 0) {
      setShown({ label, since: Date.now() });
      return;
    }
    const timer = setTimeout(() => setShown({ label, since: Date.now() }), wait);
    return () => clearTimeout(timer);
  }, [label, shown, holdMs]);
  return shown.label;
}

/** A list filtered by a search box's query, with the query state the box binds to. */
export function useListSearch<T>(items: readonly T[], options: ListSearchOptions<T>) {
  const [query, setQuery] = useState("");
  return { query, setQuery, ...listSearch(items, query, options) };
}
