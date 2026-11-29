/** First letters of the first and last word, else the first two letters of the only word. */
export function accountInitials(label: string): string {
  const words = label.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const letters = (word: string | undefined) => [...(word ?? "")];
  const initials =
    words.length > 1
      ? (letters(words[0])[0] ?? "") + (letters(words[words.length - 1])[0] ?? "")
      : letters(words[0]).slice(0, 2).join("");
  return initials.toUpperCase() || "?";
}
