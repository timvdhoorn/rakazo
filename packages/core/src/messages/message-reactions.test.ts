import type { MessageBlock } from "@rakazo/contracts";
import { describe, expect, it } from "vitest";
import { separateAskAnswers } from "../asks/ask-replies.js";
import { messageReaction, projectMessageReactions } from "./message-reactions.js";

const message = (id: string, text: string, replyToMessageId?: string, author?: string) => ({
  id,
  role: "user",
  blocks: [{ kind: "text", text }] as MessageBlock[],
  replyToMessageId,
  ...(author ? { author: { id: author, name: `Name ${author}` } } : {}),
});

describe("reaction conversation presentation", () => {
  it("counts each person once and keeps distinct reactions without replacing earlier messages", () => {
    const parent = message("parent", "Hello");
    const messages = [
      parent,
      message("one", "❤️", parent.id, "ann"),
      message("two", "👍", parent.id, "ann"),
      message("three", "❤️", parent.id, "bob"),
    ];
    const result = projectMessageReactions(messages);
    expect(result.visibleMessages).toEqual([parent]);
    expect([...result.reactions.get(parent.id)!]).toEqual([
      ["❤️", 2],
      ["👍", 1],
    ]);
    expect(messages).toHaveLength(4);
  });
  it("treats the same emoji from the same person as a toggle", () => {
    const parent = message("parent", "Hello");
    const messages = [
      parent,
      message("a1", "👍", parent.id, "ann"),
      message("b1", "👍", parent.id, "bob"),
      message("a2", "👍", parent.id, "ann"),
      message("c1", "❤️", parent.id, "ann"),
      message("c2", "❤️", parent.id, "ann"),
    ];
    const result = projectMessageReactions(messages);
    expect(result.visibleMessages).toEqual([parent]);
    expect([...result.reactions.get(parent.id)!]).toEqual([["👍", 1]]);
    expect([...result.reactors.get(parent.id)!.get("👍")!]).toEqual([["bob", "Name bob"]]);
  });
  it("drops the reaction entry when every person toggled it off", () => {
    const parent = message("parent", "Hello");
    const result = projectMessageReactions([
      parent,
      message("one", "🎉", parent.id, "ann"),
      message("two", "🎉", parent.id, "ann"),
    ]);
    expect(result.visibleMessages).toEqual([parent]);
    expect(result.reactions.has(parent.id)).toBe(false);
  });
  it("keeps replies visible when their parent is outside the loaded page", () => {
    const reply = message("reply", "❤️", "old-parent");
    expect(projectMessageReactions([reply]).visibleMessages).toEqual([reply]);
  });
  it("does not collapse ordinary replies, standalone emoji, or bot messages", () => {
    expect(messageReaction(message("one", "❤️"))).toBeNull();
    expect(messageReaction(message("two", "❤️ thank you", "parent"))).toBeNull();
    expect(messageReaction({ ...message("three", "❤️", "parent"), role: "bot" })).toBeNull();
  });
});

it("keeps a linked emoji answer visible without duplicating it as a reaction or inline answer", () => {
  const ask: MessageBlock = {
    kind: "ask",
    text: "Does that work?",
    status: "answered",
    answer: "👍",
    answerMessageId: "answer",
  };
  const question = { id: "question", role: "bot", blocks: [ask] };
  const answer = message("answer", "👍", question.id);
  const reaction = message("reaction", "❤️", answer.id);
  const result = projectMessageReactions([question, answer, reaction]);
  expect(result.visibleMessages).toEqual([question, answer]);
  expect(result.reactions.has(question.id)).toBe(false);
  expect([...result.reactions.get(answer.id)!]).toEqual([["❤️", 1]]);
  expect(separateAskAnswers(result.visibleMessages).get(question.id)?.has(ask)).toBe(true);
});
