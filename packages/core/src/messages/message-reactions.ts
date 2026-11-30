import type { MessageBlock, MessageReaction } from "@rakazo/contracts";
import { MessageReactionSchema } from "@rakazo/contracts";

type ReactionMessage = {
  id: string;
  role: string;
  blocks: MessageBlock[];
  replyToMessageId?: string | null;
  author?: { id: string; name: string };
};

/** Emoji-only user replies are conversation messages displayed compactly beneath their target. */
export function messageReaction(
  message: Pick<ReactionMessage, "role" | "blocks" | "replyToMessageId">,
): MessageReaction | null {
  if (message.role !== "user" || !message.replyToMessageId || message.blocks.length !== 1)
    return null;
  const block = message.blocks[0];
  return block?.kind === "text" ? (MessageReactionSchema.safeParse(block.text).data ?? null) : null;
}

/**
 * Reactions are append-only emoji replies, so the same person sending the same emoji again
 * is a toggle: an even number of them is no reaction. `reactions` counts the people whose
 * reaction is on; `reactors` names them (author id to name) for labels and for "is mine".
 */
export function projectMessageReactions<Message extends ReactionMessage>(
  messages: readonly Message[],
) {
  const parents = new Map(messages.map((message) => [message.id, message]));
  const answerMessageIds = new Set<string>();
  for (const message of messages) {
    for (const block of message.blocks) {
      if (block.kind === "ask" && block.status === "answered" && block.answerMessageId) {
        answerMessageIds.add(block.answerMessageId);
      }
    }
  }
  const reactions = new Map<string, Map<MessageReaction, number>>();
  const reactors = new Map<string, Map<MessageReaction, Map<string, string>>>();
  const visibleMessages = messages.filter((message) => {
    // A linked answer belongs in its own bubble even when it consists of one emoji.
    if (answerMessageIds.has(message.id)) return true;
    const emoji = messageReaction(message);
    const parentId = message.replyToMessageId;
    const parent = parentId ? parents.get(parentId) : undefined;
    // Keep an ordinary reply bubble when the parent is outside the loaded page, so it can be opened.
    if (
      !emoji ||
      !parentId ||
      !parent ||
      (messageReaction(parent) && !answerMessageIds.has(parent.id)) ||
      parentId === message.id
    )
      return true;
    const byEmoji = reactors.get(parentId) ?? new Map<MessageReaction, Map<string, string>>();
    const people = byEmoji.get(emoji) ?? new Map<string, string>();
    const authorId = message.author?.id ?? "";
    if (people.has(authorId)) people.delete(authorId);
    else people.set(authorId, message.author?.name ?? "");
    byEmoji.set(emoji, people);
    reactors.set(parentId, byEmoji);
    const counts = reactions.get(parentId) ?? new Map<MessageReaction, number>();
    if (people.size) counts.set(emoji, people.size);
    else counts.delete(emoji);
    if (counts.size) reactions.set(parentId, counts);
    else reactions.delete(parentId);
    return false;
  });
  return { visibleMessages, reactions, reactors };
}
