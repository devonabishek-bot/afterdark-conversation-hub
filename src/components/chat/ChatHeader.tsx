import { useEffect, useState } from "react";
import { ArrowLeft, Maximize, Minimize, Pencil, Reply, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatAvatar } from "./ChatAvatar";
import type { Chat } from "./types";

/** Actions for the message picked with tap and hold; replaces the contact row while set. */
export interface HeaderSelection {
  canEdit: boolean;
  onCancel: () => void;
  onReply: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

interface ChatHeaderProps {
  chat: Chat;
  selection: HeaderSelection | null;
  seenEnabled: boolean;
  onBack: () => void;
  onToggleSeen: (() => void) | undefined;
}

const iconButton =
  "flex size-9 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";

// Sits a little below the top edge on phones, clear of the status bar or notch.
const bar =
  "box-content flex h-15 shrink-0 items-center border-b border-border/70 bg-panel pt-[max(env(safe-area-inset-top),0.625rem)] md:pt-0";

export function ChatHeader({
  chat,
  selection,
  seenEnabled,
  onBack,
  onToggleSeen,
}: ChatHeaderProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => setIsFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const toggleFullscreen = () => {
    // Some phone browsers (iPhone Safari) have no page fullscreen at all.
    const root = document.documentElement as Partial<HTMLElement>;
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : root.requestFullscreen?.call(document.documentElement);
    request?.catch(() => {
      // The browser refused (unsupported or blocked); the button simply does nothing.
    });
  };

  const seenLabel = `Seen: ${seenEnabled ? "ON" : "OFF"}`;
  const pillClass = cn(
    "shrink-0 rounded-full bg-surface px-2.5 py-1.5 text-[11px] leading-none font-medium tracking-wide",
    seenEnabled ? "text-primary" : "text-muted-foreground",
  );

  if (selection) {
    return (
      <header className={cn(bar, "gap-1 pr-1.5 pl-1 md:pr-3 md:pl-4")}>
        <button
          type="button"
          onClick={selection.onCancel}
          aria-label="Cancel selection"
          className={iconButton}
        >
          <ArrowLeft className="size-5" />
        </button>
        <p className="min-w-0 flex-1 pl-3 text-xl font-medium text-foreground">
          1<span className="sr-only"> message selected</span>
        </p>
        <button type="button" onClick={selection.onReply} aria-label="Reply" className={iconButton}>
          <Reply className="size-5" />
        </button>
        {selection.canEdit && (
          <button type="button" onClick={selection.onEdit} aria-label="Edit" className={iconButton}>
            <Pencil className="size-5" />
          </button>
        )}
        <button
          type="button"
          onClick={selection.onDelete}
          aria-label="Delete"
          className={iconButton}
        >
          <Trash2 className="size-5" />
        </button>
      </header>
    );
  }

  return (
    <header className={cn(bar, "gap-1.5 pr-1.5 pl-1 md:gap-3 md:pr-3 md:pl-4")}>
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to chats"
        className={cn(iconButton, "md:hidden")}
      >
        <ArrowLeft className="size-5" />
      </button>
      <ChatAvatar name={chat.name} src={chat.avatarUrl} />
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-[17px] leading-5.5 font-medium text-foreground">
          {chat.name}
        </h2>
        <p className="flex items-center gap-1.5 text-[11.5px] leading-4 text-muted-foreground md:text-xs">
          <span className="truncate">{chat.phone}</span>
          <span
            aria-hidden
            className={cn(
              "size-1.5 shrink-0 rounded-full",
              chat.isOnline ? "bg-primary" : "bg-muted-foreground/60",
            )}
          />
          <span className="shrink-0">{chat.isOnline ? "Online" : "Offline"}</span>
        </p>
      </div>
      {onToggleSeen ? (
        <button
          type="button"
          onClick={onToggleSeen}
          aria-pressed={seenEnabled}
          className={cn(pillClass, "transition-colors hover:bg-accent")}
        >
          {seenLabel}
        </button>
      ) : (
        <span className={pillClass}>{seenLabel}</span>
      )}
      <button
        type="button"
        onClick={toggleFullscreen}
        aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        className={iconButton}
      >
        {isFullscreen ? <Minimize className="size-4.5" /> : <Maximize className="size-4.5" />}
      </button>
    </header>
  );
}
