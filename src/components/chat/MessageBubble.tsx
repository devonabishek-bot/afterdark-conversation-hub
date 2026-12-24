import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  Ban,
  Check,
  CheckCheck,
  ChevronDown,
  Clock,
  FileText,
  Info,
  Pencil,
  Reply,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { formatTime, isSticker, viewOnceLabel } from "./format";
import type { Message } from "./types";

/** How far a message must be dragged to the right before letting go replies to it. */
const SWIPE_TRIGGER = 56;
const SWIPE_MAX = 84;
/** How long a finger must rest on a message before it gets selected. */
const HOLD_MS = 450;

const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

interface MessageBubbleProps {
  message: Message;
  /** First message of a run from the same sender: draws the corner tail. */
  showTail: boolean;
  /** Picked with tap and hold: highlighted, with the reaction bar next to it. */
  selected: boolean;
  onSelect: (message: Message) => void;
  onReply: (message: Message) => void;
  onReact: (messageId: string, emoji: string) => void;
  onEdit: (message: Message) => void;
  onDelete: (messageId: string) => void;
  onJumpTo: (messageId: string) => void;
  /** Set for your own group messages: opens the Info panel. */
  onInfo: ((message: Message) => void) | undefined;
}

function StatusTicks({ message }: { message: Message }) {
  if (!message.fromMe || message.deleted) return null;
  const status = message.status ?? "sent";
  if (status === "pending") return <Clock aria-label="Sending" className="size-3" />;
  if (status === "sent") return <Check aria-label="Sent" className="size-3.5" />;
  return (
    <CheckCheck
      aria-label={status === "read" ? "Read" : "Delivered"}
      className={cn("size-3.5", status === "read" && "text-tick-read")}
    />
  );
}

function Meta({ message, tone }: { message: Message; tone: "bubble" | "overlay" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[11.5px] leading-none whitespace-nowrap",
        tone === "overlay"
          ? "text-foreground/90"
          : message.fromMe
            ? "text-foreground/60"
            : "text-muted-foreground",
      )}
    >
      {message.deleted ? (
        <span className="italic">(deleted)</span>
      ) : message.edited ? (
        <span className="italic">(edited)</span>
      ) : null}
      <time suppressHydrationWarning>{formatTime(message.timestamp)}</time>
      <StatusTicks message={message} />
    </span>
  );
}

function Tail({ fromMe }: { fromMe: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 8 13"
      className={cn(
        "absolute top-0 h-[13px] w-2",
        fromMe ? "-right-2 text-bubble-out" : "-left-2 text-bubble-in",
      )}
    >
      <path
        fill="currentColor"
        d={
          fromMe
            ? "M5.188 0H0v11.193l6.467-8.625C7.526 1.156 6.958 0 5.188 0z"
            : "M2.812 0H8v11.193L1.533 2.568C.474 1.156 1.042 0 2.812 0z"
        }
      />
    </svg>
  );
}

export function MessageBubble({
  message,
  showTail,
  selected,
  onSelect,
  onReply,
  onReact,
  onEdit,
  onDelete,
  onJumpTo,
  onInfo,
}: MessageBubbleProps) {
  const { fromMe, deleted } = message;
  const viewOnce = Boolean(message.viewOnce) && !deleted;
  const sticker = !viewOnce && isSticker(message) && Boolean(message.mediaUrl);
  const kind = sticker ? "sticker" : (message.kind ?? "text");
  const hasMedia = !viewOnce && (kind === "image" || kind === "video") && Boolean(message.mediaUrl);
  const mediaOnly = hasMedia && !message.text;
  const canEdit = fromMe && !deleted && Boolean(message.text);
  const reactions = message.reactions?.filter((r) => r.count > 0) ?? [];
  const [menuOpen, setMenuOpen] = useState(false);

  // Touch screens have no hover: tap and hold selects the message instead.
  const rowRef = useRef<HTMLDivElement>(null);
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);
  const held = useRef(false);
  const touching = useRef(false);
  const [barBelow, setBarBelow] = useState(false);

  const cancelHold = () => {
    if (hold.current) clearTimeout(hold.current);
    hold.current = null;
  };
  useEffect(() => cancelHold, []);

  const select = () => {
    cancelHold();
    drag.current = null;
    held.current = true;
    setDragX(0);
    navigator.vibrate?.(15);
    onSelect(message);
  };

  // Near the top of the list there is no room above the message for the reaction bar.
  useLayoutEffect(() => {
    if (!selected) return;
    const row = rowRef.current;
    const scroller = row?.closest("[data-chat-scroller]");
    if (!row || !scroller) return;
    setBarBelow(row.getBoundingClientRect().top - scroller.getBoundingClientRect().top < 64);
  }, [selected]);

  // Drag a message to the right to reply (touch and pen; a mouse keeps text selection).
  const [dragX, setDragX] = useState(0);
  const drag = useRef<{ id: number; x: number; y: number; active: boolean } | null>(null);
  const swiped = useRef(false);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    swiped.current = false;
    held.current = false;
    touching.current = e.pointerType !== "mouse";
    if (deleted || !touching.current) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false };
    cancelHold();
    hold.current = setTimeout(select, HOLD_MS);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) cancelHold();
    if (!d.active) {
      // A mostly vertical move is a scroll, not a swipe.
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      if (dx < 10) return;
      d.active = true;
      swiped.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const next = Math.min(SWIPE_MAX, Math.max(0, dx - 10));
    if (next >= SWIPE_TRIGGER && dragX < SWIPE_TRIGGER) navigator.vibrate?.(10);
    setDragX(next);
  };

  const endDrag = (reply: boolean) => {
    cancelHold();
    const wasActive = drag.current?.active ?? false;
    drag.current = null;
    if (reply && wasActive && dragX >= SWIPE_TRIGGER) onReply(message);
    setDragX(0);
  };

  const menu = (
    <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
      <DropdownMenuTrigger
        aria-label="Message options"
        className={cn(
          "absolute top-1.5 right-1.5 z-10 flex size-6 items-center justify-center rounded-full text-foreground/70 transition-opacity outline-hidden focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring opacity-0 group-hover/msg:opacity-100 [@media(hover:none)]:hidden data-[state=open]:opacity-100",
          sticker || mediaOnly
            ? "bg-canvas/60"
            : fromMe
              ? "bg-bubble-out shadow-[0_0_8px_6px_var(--bubble-out)]"
              : "bg-bubble-in shadow-[0_0_8px_6px_var(--bubble-in)]",
        )}
      >
        <ChevronDown className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={fromMe ? "end" : "start"} className="min-w-44 border-border">
        {!deleted && (
          <>
            <div className="flex items-center justify-between gap-0.5 px-1 py-0.5">
              {QUICK_REACTIONS.map((emoji) => (
                <DropdownMenuItem
                  key={emoji}
                  aria-label={`React with ${emoji}`}
                  onSelect={() => onReact(message.id, emoji)}
                  className="justify-center rounded-full px-1.5 text-lg"
                >
                  {emoji}
                </DropdownMenuItem>
              ))}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onReply(message)}>
              <Reply className="size-4" /> Reply
            </DropdownMenuItem>
            {onInfo && (
              <DropdownMenuItem onSelect={() => onInfo(message)}>
                <Info className="size-4" /> Info
              </DropdownMenuItem>
            )}
          </>
        )}
        {canEdit && (
          <DropdownMenuItem onSelect={() => onEdit(message)}>
            <Pencil className="size-4" /> Edit
          </DropdownMenuItem>
        )}
        {deleted ? (
          <DropdownMenuItem disabled>
            <Ban className="size-4" /> Already deleted
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            onSelect={() => onDelete(message.id)}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="size-4" /> Delete
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const quote = message.quoted && (
    <button
      type="button"
      onClick={() => message.quoted && onJumpTo(message.quoted.id)}
      className="mb-1 flex w-full min-w-40 items-stretch overflow-hidden rounded-xl bg-canvas/25 text-left"
    >
      <span aria-hidden className="w-1 shrink-0 bg-primary" />
      <span className="min-w-0 flex-1 px-2.5 py-1.5">
        <span className="block truncate text-sm leading-5 font-medium text-primary">
          {message.quoted.senderName}
        </span>
        <span className="line-clamp-2 text-sm leading-5 text-foreground/65">
          {message.quoted.text}
        </span>
      </span>
      {message.quoted.thumbnailUrl && (
        <img src={message.quoted.thumbnailUrl} alt="" className="size-12 shrink-0 object-cover" />
      )}
    </button>
  );

  const textBlock = (text: ReactNode, dim: boolean) => (
    <p
      className={cn(
        "relative px-1.5 pb-0.5 text-base leading-[22px] wrap-anywhere whitespace-pre-wrap md:text-[14.5px] md:leading-5",
        dim && "text-foreground/60 italic",
      )}
    >
      {text}
      {/* Invisible copy reserves room on the last line; the visible one sits bottom-right. */}
      <span aria-hidden className="invisible inline-block h-0 pl-2.5 align-bottom">
        <Meta message={message} tone="bubble" />
      </span>
      <span className="absolute right-1 -bottom-0.5">
        <Meta message={message} tone="bubble" />
      </span>
    </p>
  );

  let body;
  if (sticker) {
    body = (
      <div className={cn("relative flex flex-col gap-1", fromMe ? "items-end" : "items-start")}>
        {menu}
        <img
          src={message.mediaUrl}
          alt="Sticker"
          className={cn("size-36 object-contain md:size-40", deleted && "opacity-50")}
        />
        <span className="rounded-full bg-canvas/70 px-2 py-1">
          <Meta message={message} tone="overlay" />
        </span>
      </div>
    );
  } else {
    body = (
      <div
        className={cn(
          "relative rounded-[18px] px-1.5 py-1.5 shadow-bubble",
          fromMe ? "bg-bubble-out" : "bg-bubble-in",
          showTail && (fromMe ? "rounded-tr-none" : "rounded-tl-none"),
        )}
      >
        {showTail && <Tail fromMe={fromMe} />}
        {menu}
        {!fromMe && message.senderName && (
          <p className="truncate px-1.5 pr-8 text-sm leading-5 font-medium text-primary">
            {message.senderName}
          </p>
        )}
        {quote}
        {hasMedia && (
          <div className="relative mb-1 overflow-hidden rounded-xl last:mb-0">
            {kind === "video" ? (
              <video src={message.mediaUrl} controls className="max-h-80 w-full max-w-xs" />
            ) : (
              <img
                src={message.mediaUrl}
                alt={message.text ?? "Photo"}
                className="max-h-80 w-full max-w-xs object-cover"
              />
            )}
            {mediaOnly && (
              <span className="absolute right-1.5 bottom-1.5 rounded-full bg-canvas/70 px-2 py-1">
                <Meta message={message} tone="overlay" />
              </span>
            )}
          </div>
        )}
        {kind === "document" && !viewOnce && (
          <div className="mb-1 flex items-center gap-2 rounded-xl bg-canvas/25 px-2.5 py-2">
            <FileText className="size-6 shrink-0 text-muted-foreground" />
            {message.mediaUrl ? (
              <a
                href={message.mediaUrl}
                download={message.fileName ?? true}
                className="min-w-0 truncate text-sm underline-offset-2 hover:underline"
              >
                {message.fileName ?? "Document"}
              </a>
            ) : (
              <span className="min-w-0 truncate text-sm">{message.fileName ?? "Document"}</span>
            )}
          </div>
        )}
        {viewOnce
          ? textBlock(
              <>
                <span
                  aria-label="View once"
                  role="img"
                  className="mr-1.5 inline-flex size-4.5 items-center justify-center rounded-full border-[1.5px] border-current align-[-3px] text-[10px] font-bold"
                >
                  1
                </span>
                {viewOnceLabel(message)}
              </>,
              false,
            )
          : message.text
            ? textBlock(message.text, Boolean(deleted))
            : !mediaOnly && textBlock(deleted ? "This message was deleted" : "", Boolean(deleted))}
      </div>
    );
  }

  const progress = Math.min(dragX / SWIPE_TRIGGER, 1);

  return (
    <div
      ref={rowRef}
      data-selected={selected || undefined}
      className="relative flex touch-pan-y flex-col [@media(hover:none)]:select-none"
      onPointerDown={onPointerDown}
      onContextMenu={(e) => {
        // Phones raise their own long-press menu; ours replaces it.
        if (!touching.current) return;
        e.preventDefault();
        if (!held.current && !deleted) select();
      }}
      onClickCapture={(e) => {
        // Lifting the finger after a hold must not count as a tap.
        if (!held.current) return;
        held.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      onPointerMove={onPointerMove}
      onPointerUp={() => endDrag(true)}
      onPointerCancel={() => endDrag(false)}
    >
      {selected && (
        <span aria-hidden className="absolute inset-y-0 -right-[50vw] -left-[50vw] bg-primary/20" />
      )}
      {dragX > 0 && (
        <span
          aria-hidden
          style={{ opacity: progress, scale: 0.5 + progress * 0.5 }}
          className={cn(
            "absolute top-1/2 left-0 mt-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-surface",
            progress >= 1 ? "text-primary" : "text-muted-foreground",
          )}
        >
          <Reply className="size-4.5" />
        </span>
      )}
      <div
        id={`msg-${message.id}`}
        data-testid="message"
        style={dragX > 0 ? { translate: `${dragX}px 0` } : undefined}
        className={cn(
          dragX === 0 && "transition-[translate] duration-200 ease-out",
          "group/msg relative flex max-w-[85%] scroll-mt-4 flex-col md:max-w-[65%]",
          fromMe ? "items-end self-end" : "items-start self-start",
          showTail ? "mt-3" : "mt-0.5",
        )}
      >
        {selected && (
          <div
            role="group"
            aria-label="React to message"
            className={cn(
              "absolute z-30 flex items-center gap-0.5 rounded-full bg-surface px-1.5 py-1 shadow-lg shadow-black/40 animate-in fade-in zoom-in-90 duration-150",
              barBelow ? "top-full mt-1.5" : "bottom-full mb-1.5",
              fromMe ? "right-0 origin-bottom-right" : "left-0 origin-bottom-left",
            )}
          >
            {QUICK_REACTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                aria-label={`React with ${emoji}`}
                onClick={() => onReact(message.id, emoji)}
                className="flex size-10 items-center justify-center rounded-full text-[26px] leading-none transition-transform active:scale-125"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
        {body}
        {reactions.length > 0 && (
          <div
            className={cn("relative z-10 -mt-1.5 flex flex-wrap gap-1", fromMe ? "mr-2" : "ml-2")}
          >
            {reactions.map((r) => (
              <button
                key={r.emoji}
                type="button"
                onClick={() => onReact(message.id, r.emoji)}
                aria-label={`${r.emoji} ${r.count}${r.byMe ? ", tap to remove" : ""}`}
                className={cn(
                  "flex items-center gap-1 rounded-full border bg-surface px-1.5 py-0.5 text-[13px] leading-4.5 shadow-bubble transition-colors hover:bg-field",
                  r.byMe ? "border-primary/70" : "border-canvas",
                )}
              >
                <span>{r.emoji}</span>
                {r.count > 1 && (
                  <span className="text-[11px] text-muted-foreground">{r.count}</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
