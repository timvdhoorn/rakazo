import { useLayoutEffect, useRef, useState } from "react";

/** More new rows than this at once are loaded history or a refresh, not a message arriving. */
const MAX_ENTERING_ROWS = 2;

/** Ids that stand in for a message until its stored row replaces them. */
const STAND_IN_PREFIXES = ["pending:", "progress:", "subagent:"];

const NONE: ReadonlySet<string> = new Set();

/**
 * Ids of the rows that just arrived at the end of the list while the reader was at the bottom, so
 * only they animate in. Not counted: the first render, older rows prepended above, large batches,
 * and a stored row that replaces a stand-in (your pending send, the live reply) which is already
 * on screen. Holds only the latest batch.
 */
export function useEnteringRows(ids: readonly string[], atEnd: boolean): ReadonlySet<string> {
  const previous = useRef<readonly string[] | null>(null);
  const [entering, setEntering] = useState(NONE);
  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = ids;
    if (!before) return;
    const known = new Set(before);
    const added = ids.filter((id) => !known.has(id));
    if (added.length === 0) return;
    const now = new Set(ids);
    const replacesStandIn = before.some(
      (id) => !now.has(id) && STAND_IN_PREFIXES.some((prefix) => id.startsWith(prefix)),
    );
    const atTail = added.every((id) => ids.slice(-added.length).includes(id));
    const animate = atEnd && !replacesStandIn && atTail && added.length <= MAX_ENTERING_ROWS;
    setEntering(animate ? new Set(added) : NONE);
  }, [ids, atEnd]);
  return entering;
}
