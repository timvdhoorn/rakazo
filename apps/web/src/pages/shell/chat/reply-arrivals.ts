import type { ThreadMessage } from "@rakazo/contracts";
import { isPeerReceiptBlocks } from "@rakazo/core";

/** The finished messages on screen at one moment. */
export type ShownMessages = { ids: ReadonlySet<string>; lastSeq: number };

/** Only finished messages count: the live `progress:` message streams and is never a new reply. */
export function shownMessages(messages: readonly ThreadMessage[]): ShownMessages {
  const finished = messages.filter((message) => !message.id.startsWith("progress:"));
  return {
    ids: new Set(finished.map((message) => message.id)),
    lastSeq: finished.reduce((last, message) => Math.max(last, message.seq), 0),
  };
}

/**
 * The bot replies in `messages` that are newer than everything in `previous`, in order. Earlier
 * history, your own messages and peer receipts never count.
 */
export function arrivedReplies(
  previous: ShownMessages,
  messages: readonly ThreadMessage[],
): ThreadMessage[] {
  return messages.filter(
    (message) =>
      !message.id.startsWith("progress:") &&
      message.role === "bot" &&
      message.seq > previous.lastSeq &&
      !previous.ids.has(message.id) &&
      !isPeerReceiptBlocks(message.blocks),
  );
}
