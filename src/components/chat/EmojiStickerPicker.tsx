import { Delete, Smile, Sticker as StickerIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { EMOJI_GROUPS } from "./emoji-data";
import type { Sticker } from "./types";

export type PickerTab = "emoji" | "stickers";

interface EmojiStickerPickerProps {
  tab: PickerTab;
  stickers: Sticker[];
  recentEmoji: string[];
  onTabChange: (tab: PickerTab) => void;
  onPickEmoji: (emoji: string) => void;
  onBackspace: () => void;
  onPickSticker: (sticker: Sticker) => void;
}

const tabButton =
  "flex h-9 w-16 items-center justify-center rounded-full text-muted-foreground transition-colors aria-pressed:bg-accent aria-pressed:text-foreground";

export function EmojiStickerPicker({
  tab,
  stickers,
  recentEmoji,
  onTabChange,
  onPickEmoji,
  onBackspace,
  onPickSticker,
}: EmojiStickerPickerProps) {
  const groups =
    recentEmoji.length > 0
      ? [{ name: "Recents", emoji: recentEmoji }, ...EMOJI_GROUPS]
      : EMOJI_GROUPS;

  return (
    <div
      data-testid="picker"
      // Keep the text field's cursor (and the desktop focus) where it was.
      onPointerDown={(e) => e.preventDefault()}
      className="flex h-[min(320px,45dvh)] shrink-0 flex-col rounded-t-3xl bg-panel pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_0_var(--border)]"
    >
      <div className="grid shrink-0 grid-cols-[2.5rem_1fr_2.5rem] items-center px-3 pt-2.5 pb-1.5">
        <span />
        <div className="flex justify-self-center rounded-full border border-border bg-surface p-0.5">
          <button
            type="button"
            aria-label="Emoji"
            aria-pressed={tab === "emoji"}
            onClick={() => onTabChange("emoji")}
            className={tabButton}
          >
            <Smile className="size-5" />
          </button>
          {stickers.length > 0 && (
            <button
              type="button"
              aria-label="Stickers"
              aria-pressed={tab === "stickers"}
              onClick={() => onTabChange("stickers")}
              className={tabButton}
            >
              <StickerIcon className="size-5" />
            </button>
          )}
        </div>
        {tab === "emoji" ? (
          <button
            type="button"
            aria-label="Delete last character"
            onClick={onBackspace}
            className="flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface"
          >
            <Delete className="size-5.5" />
          </button>
        ) : (
          <span />
        )}
      </div>

      <div className="scrollbar-slim min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-3">
        {tab === "emoji" ? (
          groups.map((g) => (
            <section key={g.name} aria-label={g.name}>
              <h3 className="px-2 pt-3 pb-1.5 text-sm font-semibold text-muted-foreground">
                {g.name}
              </h3>
              <div className="grid grid-cols-8 md:grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))]">
                {g.emoji.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={emoji}
                    onClick={() => onPickEmoji(emoji)}
                    className={cn(
                      "flex aspect-square items-center justify-center rounded-xl text-[26px] leading-none transition-[background-color,scale] hover:bg-surface active:scale-90",
                    )}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="grid grid-cols-4 gap-1 pt-2 md:grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))]">
            {stickers.map((sticker) => (
              <button
                key={sticker.id}
                type="button"
                aria-label={`Send sticker ${sticker.label ?? sticker.id}`}
                onClick={() => onPickSticker(sticker)}
                className="aspect-square rounded-2xl p-1.5 transition-[background-color,scale] hover:bg-surface active:scale-90"
              >
                <img src={sticker.url} alt="" loading="lazy" className="size-full object-contain" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
