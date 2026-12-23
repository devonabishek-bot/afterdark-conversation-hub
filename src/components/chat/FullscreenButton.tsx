import { useEffect, useState } from "react";
import { Maximize, Minimize } from "lucide-react";
import { cn } from "@/lib/utils";

/** Enters and leaves page fullscreen; used by the chat list and the chat header. */
export function FullscreenButton({ className }: { className?: string }) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => setIsFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const toggle = () => {
    // Some phone browsers (iPhone Safari) have no page fullscreen at all.
    const root = document.documentElement as Partial<HTMLElement>;
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : root.requestFullscreen?.call(document.documentElement);
    request?.catch(() => {
      // The browser refused (unsupported or blocked); the button simply does nothing.
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-ring",
        className,
      )}
    >
      {isFullscreen ? <Minimize className="size-4.5" /> : <Maximize className="size-4.5" />}
    </button>
  );
}
