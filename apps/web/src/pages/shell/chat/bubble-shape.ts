import { cn } from "@rakazo/ui-web";

/**
 * Bubbles that continue a neighbour from the same sender tighten the corner on the joined side:
 * the right edge for your own messages and the left for a bot's, mirrored in right-to-left UIs.
 * The `rtl:` variant follows the page direction; logical corners (`rounded-se-*`) would follow the
 * bubble's own `dir="auto"`, which flips with the text language instead of where the bubble sits.
 */
const JOINED = {
  user: {
    above: "rounded-tr-[6px] rtl:rounded-tr-2xl rtl:rounded-tl-[6px]",
    below: "rounded-br-[6px] rtl:rounded-br-2xl rtl:rounded-bl-[6px]",
  },
  bot: {
    above: "rounded-tl-[6px] rtl:rounded-tl-2xl rtl:rounded-tr-[6px]",
    below: "rounded-bl-[6px] rtl:rounded-bl-2xl rtl:rounded-br-[6px]",
  },
} as const;

export function bubbleShape(
  role: "user" | "bot",
  joined: { above?: boolean; below?: boolean } = {},
) {
  return cn(joined.above && JOINED[role].above, joined.below && JOINED[role].below);
}
