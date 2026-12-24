import { useEffect } from "react";
import { X } from "lucide-react";
import { ChatAvatar } from "./ChatAvatar";
import { formatDayLabel, formatTime, messageSnippet } from "./format";
import type { Message } from "./types";

const when = (ts: number | undefined) => (ts ? `${formatDayLabel(ts)}, ${formatTime(ts)}` : "—");

/** Who received and who read (or opened) one of your group messages. */
export function MessageInfoPanel({ message, onClose }: { message: Message; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const seenLabel = message.viewOnce ? "Opened" : "Read";
  const receipts = message.receipts ?? [];

  return (
    <div
      role="dialog"
      aria-label="Message info"
      className="absolute inset-0 z-40 flex flex-col bg-panel pt-[env(safe-area-inset-top)] md:left-auto md:w-80 md:border-l md:border-border"
    >
      <div className="flex h-16 shrink-0 items-center gap-2 px-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close message info"
          className="flex size-10 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-surface"
        >
          <X className="size-5" />
        </button>
        <h3 className="text-xl font-semibold text-foreground">Message info</h3>
      </div>
      <p className="mx-4 mb-3 line-clamp-3 self-end rounded-2xl bg-bubble-out px-3 py-2 text-sm wrap-anywhere text-foreground">
        {messageSnippet(message)}
      </p>
      <ul className="scrollbar-slim min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4">
        {receipts.map((r) => (
          <li key={r.participantId} className="flex items-center gap-3 px-3 py-2.5">
            <ChatAvatar name={r.name} src={undefined} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-medium text-foreground">{r.name}</p>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 text-xs leading-5 text-muted-foreground">
                <dt>Delivered</dt>
                <dd suppressHydrationWarning>{when(r.deliveredAt)}</dd>
                <dt className={r.readAt ? "text-tick-read" : undefined}>{seenLabel}</dt>
                <dd suppressHydrationWarning>{when(r.readAt)}</dd>
              </dl>
            </div>
          </li>
        ))}
        {receipts.length === 0 && (
          <li className="px-6 py-8 text-center text-sm text-muted-foreground">No receipts yet</li>
        )}
      </ul>
    </div>
  );
}
