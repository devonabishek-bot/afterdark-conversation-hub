import { useEffect, useRef, useState } from "react";
import { Keyboard, Pencil, Plus, SendHorizontal, Smile, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { messageSnippet } from "./format";
import { EmojiStickerPicker, type PickerTab } from "./EmojiStickerPicker";
import type { Message, Sticker } from "./types";

interface ComposerProps {
  /** On phones Enter adds a line and the picker takes the keyboard's place. */
  isMobile: boolean;
  stickers: Sticker[];
  recentEmoji: string[];
  onUseEmoji: (emoji: string) => void;
  onSendSticker: (sticker: Sticker) => void;
  contactName: string;
  replyingTo: Message | null;
  editing: Message | null;
  onCancelContext: () => void;
  onSend: (text: string) => void;
  onAttach: (files: File[]) => void;
}

export function Composer({
  isMobile,
  stickers,
  recentEmoji,
  onUseEmoji,
  onSendSticker,
  contactName,
  replyingTo,
  editing,
  onCancelContext,
  onSend,
  onAttach,
}: ComposerProps) {
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [picker, setPicker] = useState<PickerTab | null>(null);
  // Where the next emoji goes; remembered because the field loses focus on phones.
  const caret = useRef({ start: 0, end: 0 });
  const context = editing ?? replyingTo;

  const rememberCaret = () => {
    const el = inputRef.current;
    if (el) caret.current = { start: el.selectionStart, end: el.selectionEnd };
  };

  const replaceText = (next: string, position: number) => {
    setText(next);
    caret.current = { start: position, end: position };
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el && document.activeElement === el) el.setSelectionRange(position, position);
    });
  };

  const insertEmoji = (emoji: string) => {
    const { start, end } = caret.current;
    replaceText(text.slice(0, start) + emoji + text.slice(end), start + emoji.length);
    onUseEmoji(emoji);
  };

  const backspace = () => {
    const { start, end } = caret.current;
    if (start !== end) return replaceText(text.slice(0, start) + text.slice(end), start);
    const before = text.slice(0, start);
    // Remove one whole emoji, not half of it.
    const parts =
      typeof Intl.Segmenter === "function"
        ? Array.from(new Intl.Segmenter().segment(before), (part) => part.segment)
        : Array.from(before);
    const kept = parts.slice(0, -1).join("");
    replaceText(kept + text.slice(end), kept.length);
  };

  const togglePicker = () => {
    if (picker) {
      setPicker(null);
      inputRef.current?.focus({ preventScroll: true });
      return;
    }
    rememberCaret();
    if (isMobile) inputRef.current?.blur();
    setPicker("emoji");
  };
  const canSend = text.trim().length > 0;

  useEffect(() => {
    if (!editing) return;
    const value = editing.text ?? "";
    setText(value);
    caret.current = { start: value.length, end: value.length };
  }, [editing]);

  useEffect(() => {
    if (context) inputRef.current?.focus({ preventScroll: true });
  }, [context]);

  // Grow with the text, up to about five lines.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  const submit = () => {
    const value = text.trim();
    if (!value) return;
    onSend(value);
    setText("");
    caret.current = { start: 0, end: 0 };
  };

  const cancel = () => {
    if (editing) {
      setText("");
      caret.current = { start: 0, end: 0 };
    }
    onCancelContext();
  };

  return (
    <div className="shrink-0">
      <form
        className={cn(
          "flex items-end gap-1.5 px-2 pt-1 md:px-[7%]",
          picker ? "pb-2" : "pb-[max(0.5rem,env(safe-area-inset-bottom))]",
        )}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="min-w-0 flex-1 rounded-[26px] bg-surface shadow-bubble">
          {context && (
            <div className="p-1.5 pb-0" data-testid="composer-context">
              <div className="flex items-stretch overflow-hidden rounded-[20px] bg-canvas/40">
                <span aria-hidden className="w-1 shrink-0 bg-primary" />
                <div className="min-w-0 flex-1 px-3 py-2">
                  <p className="flex items-center gap-1.5 truncate text-sm leading-5 font-medium text-primary">
                    {editing ? (
                      <>
                        <Pencil className="size-3" /> Edit message
                      </>
                    ) : context.fromMe ? (
                      "You"
                    ) : (
                      contactName
                    )}
                  </p>
                  <p className="truncate text-sm leading-5 text-muted-foreground">
                    {messageSnippet(context)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={cancel}
                  aria-label={editing ? "Cancel edit" : "Cancel reply"}
                  className="m-1 flex size-8 shrink-0 items-center justify-center self-start rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <X className="size-4.5" />
                </button>
              </div>
            </div>
          )}
          <div className="flex items-end">
            <input
              ref={fileRef}
              type="file"
              multiple
              hidden
              aria-label="Attach files"
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                if (files.length > 0) onAttach(files);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={togglePicker}
              aria-label={picker ? "Show keyboard" : "Emoji and stickers"}
              aria-expanded={picker !== null}
              className="m-1 mr-0 flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {picker ? <Keyboard className="size-6" /> : <Smile className="size-6" />}
            </button>
            <textarea
              ref={inputRef}
              rows={1}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                rememberCaret();
              }}
              onSelect={rememberCaret}
              onFocus={() => {
                if (isMobile) setPicker(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !isMobile && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submit();
                } else if (e.key === "Escape" && (context || picker)) {
                  if (picker) setPicker(null);
                  else cancel();
                }
              }}
              placeholder="Message"
              aria-label="Message"
              className="scrollbar-slim min-h-12 min-w-0 flex-1 resize-none bg-transparent px-1.5 py-3 text-[17px] leading-6 text-foreground caret-primary outline-hidden placeholder:text-muted-foreground md:text-[15px]"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label="Attach"
              disabled={Boolean(editing)}
              className="m-1 ml-0 flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
            >
              <Plus className="size-6" />
            </button>
          </div>
        </div>
        <button
          type="submit"
          aria-label={editing ? "Save edit" : "Send"}
          disabled={!canSend}
          // Keep the keyboard open on phones when the button is tapped.
          onPointerDown={(e) => e.preventDefault()}
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-bubble transition-[filter,transform] active:scale-95",
            !canSend && "brightness-75 saturate-50",
          )}
        >
          <SendHorizontal className="size-5.5" />
        </button>
      </form>
      {picker && (
        <EmojiStickerPicker
          tab={picker === "stickers" && stickers.length === 0 ? "emoji" : picker}
          stickers={editing ? [] : stickers}
          recentEmoji={recentEmoji}
          onTabChange={setPicker}
          onPickEmoji={insertEmoji}
          onBackspace={backspace}
          onPickSticker={onSendSticker}
        />
      )}
    </div>
  );
}
