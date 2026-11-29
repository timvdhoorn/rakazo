import { useTimeout } from "@rakazo/chat-ui/hooks";
import type { ThreadMessage } from "@rakazo/contracts";
import { selectableMessageText, truncatedPlainText } from "@rakazo/core";
import { useEffect, useRef, useState } from "react";
import type { ShownMessages } from "./reply-arrivals";
import { arrivedReplies, shownMessages } from "./reply-arrivals";

const ANNOUNCED_CHARS = 200;
const REPEAT_GAP_MS = 100;

/**
 * What a screen reader hears when a bot's reply lands at the end of the chat: the sender and the
 * start of the text. Only finished messages count (the live `progress:` message streams and is
 * never announced), and only ones newer than everything already shown, so the first load, earlier
 * history and your own messages stay quiet. The transcript is keyed by thread and mounts once the
 * thread has loaded, so its first render is the first load, even when the thread is empty.
 */
export function useReplyAnnouncement(
  messages: readonly ThreadMessage[],
  senderName: (message: ThreadMessage) => string,
): string {
  const shown = useRef<ShownMessages | null>(null);
  const [announcement, setAnnouncement] = useState<{ text: string; repeat: boolean } | null>(null);
  const nameOf = useRef(senderName);
  nameOf.current = senderName;
  useEffect(() => {
    const previous = shown.current;
    shown.current = shownMessages(messages);
    if (!previous) return;
    const reply = arrivedReplies(previous, messages).at(-1);
    const text = reply ? truncatedPlainText(selectableMessageText(reply), ANNOUNCED_CHARS) : "";
    if (reply && text) {
      const next = `${nameOf.current(reply)}: ${text}`;
      setAnnouncement((current) => ({ text: next, repeat: current?.text === next }));
    }
  }, [messages]);

  // Leave the mounted status empty for a separate DOM update before publishing identical text.
  useTimeout(
    () => setAnnouncement((current) => (current?.repeat ? { ...current, repeat: false } : current)),
    announcement?.repeat ? REPEAT_GAP_MS : null,
    announcement,
  );
  return announcement && !announcement.repeat ? announcement.text : "";
}
