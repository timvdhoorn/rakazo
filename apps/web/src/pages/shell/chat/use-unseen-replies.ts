import type { ThreadMessage } from "@rakazo/contracts";
import { useEffect, useRef, useState } from "react";
import type { ShownMessages } from "./reply-arrivals";
import { arrivedReplies, shownMessages } from "./reply-arrivals";

/**
 * How many finished bot replies landed at the end of the chat while the reader was scrolled away
 * from it. Reaching the end clears it. Counts replies by the same rule as the screen-reader
 * announcement.
 */
export function useUnseenReplies(messages: readonly ThreadMessage[], atEnd: boolean): number {
  const shown = useRef<ShownMessages | null>(null);
  const [unseen, setUnseen] = useState(0);
  useEffect(() => {
    const previous = shown.current;
    shown.current = shownMessages(messages);
    if (atEnd) {
      setUnseen(0);
      return;
    }
    if (!previous) return;
    const arrived = arrivedReplies(previous, messages).length;
    if (arrived > 0) setUnseen((count) => count + arrived);
  }, [messages, atEnd]);
  return unseen;
}
