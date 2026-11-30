import { i18n } from "@lingui/core";
import { Trans, useLingui } from "@lingui/react/macro";
import type { MessageReaction, ThreadMessage } from "@rakazo/contracts";
import { canReactToThreadMessage, MESSAGE_REACTIONS } from "@rakazo/contracts";
import { canMarkMessageUnread, copyableMessageText, formatTimeSeparator } from "@rakazo/core";
import {
  CopyTextFallback,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  useCopyText,
} from "@rakazo/ui-web";
import {
  Check,
  Copy,
  MessageSquareDot,
  MoreHorizontal,
  Reply,
  Smile,
  Square,
  TextCursor,
  Volume2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MessageHoverMetadata } from "../../../components/messages/MessageHoverMetadata";
import { isPendingSendMessage } from "../../../lib/composer/pending-send";
import type { PressPoint } from "../../../lib/long-press";
import { onTouchLongPress } from "../../../lib/long-press";

export function MessageHoverActions({
  message,
  side,
  speakerName,
  onReply,
  onMarkUnread,
  markedUnread = false,
  onReact,
  speech,
}: {
  message: ThreadMessage;
  side: "start" | "end";
  /** Names whose message this is, when the chat names speakers. */
  speakerName?: string;
  onReply: (message: ThreadMessage) => void;
  onMarkUnread: (message: ThreadMessage) => void;
  markedUnread?: boolean;
  onReact: (message: ThreadMessage, reaction: MessageReaction) => Promise<void>;
  speech?: { speaking: boolean; disabled: boolean; onSpeak: () => void };
}) {
  const { t } = useLingui();
  const [copiedNow, copy, copyFailed, resetCopy, copyFailedText] = useCopyText();
  // The text the last successful copy put on the clipboard: a message that changes during the
  // confirmation no longer shows as copied.
  const [copiedText, setCopiedText] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);
  const [reactionsOpen, setReactionsOpen] = useState(false);
  // Set while the menu is open from a long press on the bubble; null when it opened from More.
  const [pressPoint, setPressPoint] = useState<PressPoint | null>(null);
  const rail = useRef<HTMLDivElement>(null);
  const selectOnClose = useRef(false);

  // Streaming progress bubbles keep hover free for selection / stop clicks, and a send the
  // server has not confirmed has no stored message to act on yet.
  const actionable = !message.id.startsWith("progress:") && !isPendingSendMessage(message);

  useEffect(() => {
    const anchor = rail.current?.parentElement;
    if (!actionable || !anchor) return;
    // Keeps the iOS link and image callout from opening together with the menu; links are left
    // out of the long press, so they keep their own preview.
    anchor.classList.add("[-webkit-touch-callout:none]", "[&_a]:[-webkit-touch-callout:default]");
    const stop = onTouchLongPress(anchor, (point) => {
      setPressPoint(point);
      setMoreOpen(true);
    });
    return () => {
      stop();
      anchor.classList.remove(
        "[-webkit-touch-callout:none]",
        "[&_a]:[-webkit-touch-callout:default]",
      );
    };
  }, [actionable]);

  if (!actionable) return null;

  const when = formatTimeSeparator(message.createdAt, i18n.locale || "en", {
    today: t`Today`,
    yesterday: t`Yesterday`,
  });
  let groupLabel = t`Message actions`;
  if (speakerName && when) groupLabel = t`Message actions, ${speakerName}, ${when}`;
  else if (speakerName) groupLabel = t`Message actions, ${speakerName}`;
  else if (when) groupLabel = t`Message actions, ${when}`;
  const copied = copiedNow && copiedText === copyableMessageText(message);

  function copyMessage() {
    const text = copyableMessageText(message);
    if (!text) return;
    void copy(text).then((ok) => {
      if (ok) setCopiedText(text);
    });
  }

  // The selection is made once the menu has closed: closing returns focus and would drop it.
  function selectText() {
    const anchor = rail.current?.parentElement;
    if (!rail.current || !anchor) return;
    const range = document.createRange();
    range.setStart(anchor, 0);
    range.setEndBefore(rail.current);
    const selection = document.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }

  const canReact = canReactToThreadMessage(message);
  const iconButtonClass =
    "grid h-11 w-11 place-items-center text-muted-foreground transition-colors hover:text-foreground [@media(hover:hover)_and_(pointer:fine)]:h-7 [@media(hover:hover)_and_(pointer:fine)]:w-7";

  return (
    <>
      <MessageHoverMetadata
        ref={rail}
        pinned={moreOpen || reactionsOpen || copied || Boolean(speech?.speaking)}
        side={side}
      >
        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset brings form styling the rail does not want */}
        <div
          data-testid="message-hover-actions"
          role="group"
          aria-label={groupLabel}
          className="flex items-center gap-0.5"
        >
          {canReact ? (
            <Popover open={reactionsOpen} onOpenChange={setReactionsOpen}>
              <PopoverTrigger aria-label={t`React`} className={iconButtonClass}>
                <Smile size={15} strokeWidth={1.7} />
              </PopoverTrigger>
              <PopoverContent
                align={side === "end" ? "start" : "end"}
                className="w-auto flex-row gap-0 rounded-2xl p-1.5"
                aria-label={t`Reactions`}
              >
                {MESSAGE_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={emoji}
                    className="grid h-11 w-11 place-items-center rounded-xl text-heading1 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                    onClick={() => {
                      setReactionsOpen(false);
                      void onReact(message, emoji);
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </PopoverContent>
            </Popover>
          ) : null}
          {speech?.speaking ? (
            <button
              type="button"
              aria-label={t`Stop reading aloud`}
              onClick={speech.onSpeak}
              className={iconButtonClass}
            >
              <Square size={13} strokeWidth={1.7} />
            </button>
          ) : null}
          <button
            type="button"
            aria-label={t`Reply`}
            onClick={() => onReply(message)}
            className={iconButtonClass}
          >
            <Reply size={15} strokeWidth={1.7} />
          </button>
          <DropdownMenu
            open={moreOpen}
            onOpenChange={(open) => {
              // Opening from More is the plain menu; only a long press sets the point.
              if (open) setPressPoint(null);
              setMoreOpen(open);
            }}
            onOpenChangeComplete={(open) => {
              if (open || !selectOnClose.current) return;
              selectOnClose.current = false;
              selectText();
            }}
          >
            <DropdownMenuTrigger aria-label={t`More`} className={iconButtonClass}>
              {copied ? (
                <Check size={15} strokeWidth={1.7} />
              ) : (
                <MoreHorizontal size={15} strokeWidth={1.7} />
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent
              // A long press opens the menu at the finger, which has no trigger to hand focus back to.
              {...(pressPoint
                ? {
                    anchor: {
                      getBoundingClientRect: () => new DOMRect(pressPoint.x, pressPoint.y, 0, 0),
                    },
                    finalFocus: false,
                    align: "start" as const,
                  }
                : { align: side === "end" ? ("start" as const) : ("end" as const) })}
              className="w-auto"
            >
              {pressPoint && canReact ? (
                <>
                  <DropdownMenuGroup
                    aria-label={t`Reactions`}
                    className="flex"
                    onKeyDown={(event) => {
                      const step =
                        event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
                      if (!step) return;
                      const cells = [...event.currentTarget.children];
                      const next = cells[cells.indexOf(document.activeElement as Element) + step];
                      event.preventDefault();
                      event.stopPropagation();
                      if (next instanceof HTMLElement) next.focus();
                    }}
                  >
                    {MESSAGE_REACTIONS.map((emoji) => (
                      <DropdownMenuItem
                        key={emoji}
                        aria-label={emoji}
                        className="size-11 justify-center p-0 text-heading1"
                        onClick={() => void onReact(message, emoji)}
                      >
                        {emoji}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                </>
              ) : null}
              {pressPoint ? (
                <DropdownMenuItem onClick={() => onReply(message)}>
                  <Reply size={14} strokeWidth={1.7} />
                  <Trans>Reply</Trans>
                </DropdownMenuItem>
              ) : null}
              {canMarkMessageUnread(message) && !markedUnread ? (
                <DropdownMenuItem
                  onClick={() => {
                    setMoreOpen(false);
                    onMarkUnread(message);
                  }}
                >
                  <MessageSquareDot size={14} strokeWidth={1.7} />
                  <Trans>Mark as unread</Trans>
                </DropdownMenuItem>
              ) : null}
              <DropdownMenuItem onClick={copyMessage}>
                <Copy size={14} strokeWidth={1.7} />
                <Trans>Copy</Trans>
              </DropdownMenuItem>
              {pressPoint ? (
                <DropdownMenuItem
                  onClick={() => {
                    selectOnClose.current = true;
                  }}
                >
                  <TextCursor size={14} strokeWidth={1.7} />
                  <Trans>Select text</Trans>
                </DropdownMenuItem>
              ) : null}
              {speech && !speech.speaking ? (
                <DropdownMenuItem
                  disabled={speech.disabled}
                  onClick={() => {
                    setMoreOpen(false);
                    speech.onSpeak();
                  }}
                >
                  <Volume2 size={14} strokeWidth={1.7} />
                  <Trans>Read aloud</Trans>
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
          <span role="status" className="sr-only">
            {copied ? t`Copied` : null}
          </span>
        </div>
        <CopyTextFallback
          open={copyFailed}
          onOpenChange={resetCopy}
          text={copyFailedText}
          label={t`Copy`}
        />
      </MessageHoverMetadata>
      {/* Touch has no visible rail to pin, so what the rail would show sits under the bubble. */}
      {speech?.speaking ? (
        <button
          type="button"
          className="hidden min-h-11 items-center gap-1.5 px-1 text-muted-foreground text-body-sm [@media(hover:none)]:flex"
          onClick={speech.onSpeak}
        >
          <Square size={14} strokeWidth={1.7} />
          <Trans>Stop reading aloud</Trans>
        </button>
      ) : copied ? (
        <div
          aria-hidden="true"
          className="absolute start-2 -bottom-8 z-10 hidden h-7 items-center gap-1.5 rounded-full bg-popover px-2.5 text-popover-foreground text-body-sm shadow-md ring-1 ring-foreground/10 [@media(hover:none)]:flex"
        >
          <Check size={14} strokeWidth={1.7} />
          <Trans>Copied</Trans>
        </div>
      ) : null}
    </>
  );
}
