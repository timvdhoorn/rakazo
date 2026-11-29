import type { BotAvatarSet } from "@rakazo/contracts";
import { splitPeerLabel } from "@rakazo/core";
import type { GroupAvatarMember } from "@rakazo/ui-web";
import { BotAvatar, GroupAvatar } from "@rakazo/ui-web";

export function CollaborationMarker({
  color,
  avatarSet,
  identity,
  label,
  peerName,
  onClick,
}: {
  color: string;
  avatarSet?: BotAvatarSet;
  identity: string;
  label: string;
  peerName: string;
  onClick: () => void;
}) {
  const parts = splitPeerLabel(label, peerName);
  return (
    <div className="flex min-w-0 max-w-full justify-center">
      <button
        type="button"
        data-testid="peer-receipt-chip"
        aria-label={label}
        onClick={onClick}
        className="inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-1 text-body-sm text-muted-foreground transition-colors hover:text-foreground/75 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
      >
        {parts.before ? <span className="whitespace-pre-wrap">{parts.before}</span> : null}
        <BotAvatar avatarSet={avatarSet} color={color} identity={identity} size={16} />
        {parts.name ? (
          <span dir="auto" className="truncate font-medium">
            {parts.name}
          </span>
        ) : null}
        {parts.after ? <span className="whitespace-pre-wrap">{parts.after}</span> : null}
      </button>
    </div>
  );
}

/**
 * The working bot with what it is doing right now, such as its current tool call. While it is
 * only thinking (`thinking`, no tool or routine to name) three pulsing dots take the label's
 * place beside the avatar, so the bot (or the group) stays recognisable, and `label` is left to
 * screen readers.
 */
export function ActiveBotGlyph({
  bots,
  label,
  thinking = false,
}: {
  bots: GroupAvatarMember[];
  label: string;
  thinking?: boolean;
}) {
  return (
    <div
      role="status"
      data-thinking={thinking}
      className="flex min-h-10 min-w-0 items-center gap-2.5 px-1"
    >
      <GroupAvatar members={bots} size={28} />
      {thinking ? (
        <>
          <span
            aria-hidden="true"
            data-testid="busy-dots"
            className="flex h-7 flex-none items-center gap-1 animate-in fade-in-0 duration-200 motion-reduce:animate-none"
          >
            {[0, 1, 2].map((slot) => (
              <span
                key={slot}
                className="size-1.5 rounded-full bg-muted-foreground animate-pulse motion-reduce:animate-none"
                style={{ animationDelay: `${slot * 200}ms` }}
              />
            ))}
          </span>
          <span className="sr-only">{label}</span>
        </>
      ) : (
        <span
          key={label}
          dir="auto"
          className="block min-w-0 truncate text-body-lg text-muted-foreground animate-in fade-in-0 slide-in-from-bottom-1 duration-150 motion-reduce:animate-none"
        >
          <span className="text-shimmer">{label}</span>
        </span>
      )}
    </div>
  );
}
