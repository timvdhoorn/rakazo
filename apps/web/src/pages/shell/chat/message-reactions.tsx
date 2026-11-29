import { cn } from "@rakazo/ui-web";
import { useEffect, useRef, useState } from "react";

type Motion = { kind: "pop" | "bump"; n: number };

/**
 * Reaction pills for one message. A pill that appears after the row did pops in and one whose
 * count grows bumps; pills already there on first render stay still.
 */
export function MessageReactions({
  reactions,
  align,
}: {
  reactions: ReadonlyMap<string, number>;
  align: "start" | "end";
}) {
  const previous = useRef<ReadonlyMap<string, number> | null>(null);
  const [motion, setMotion] = useState<ReadonlyMap<string, Motion>>(new Map());

  useEffect(() => {
    const before = previous.current;
    previous.current = reactions;
    if (!before) return;
    setMotion((current) => {
      const next = new Map(current);
      for (const [emoji, count] of reactions) {
        const old = before.get(emoji);
        const kind = old === undefined ? "pop" : count > old ? "bump" : null;
        // A new key restarts the animation when the same pill grows again.
        if (kind) next.set(emoji, { kind, n: (current.get(emoji)?.n ?? 0) + 1 });
      }
      return next;
    });
  }, [reactions]);

  return (
    <div
      data-testid="message-reactions"
      className={cn("mt-1 flex flex-wrap gap-1", align === "end" && "justify-end")}
    >
      {[...reactions].map(([emoji, count]) => {
        const m = motion.get(emoji);
        return (
          <span
            key={`${emoji}:${m?.n ?? 0}`}
            data-reaction-motion={m?.kind}
            className="rk-reaction rounded-full border border-border bg-muted px-2 py-0.5 text-label"
          >
            {emoji}
            {count > 1 ? ` ${count}` : ""}
          </span>
        );
      })}
    </div>
  );
}
