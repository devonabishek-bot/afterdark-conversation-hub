import { useEffect, useState } from "react";
import { ArrowLeft, Maximize, Minimize } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatAvatar } from "./ChatAvatar";
import type { Chat } from "./types";

interface ChatHeaderProps {
  chat: Chat;
  seenEnabled: boolean;
  onBack: () => void;
  onToggleSeen: (() => void) | undefined;
}

const iconButton =
  "flex size-9 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";

export function ChatHeader({ chat, seenEnabled, onBack, onToggleSeen }: ChatHeaderProps) {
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

  return (
    <header className="flex h-15 shrink-0 items-center gap-1.5 border-b border-border/70 bg-panel pr-1.5 pl-1 md:gap-3 md:pr-3 md:pl-4">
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
