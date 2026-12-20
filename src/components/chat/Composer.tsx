import { useEffect, useRef, useState } from "react";
import { Pencil, Plus, SendHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { messageSnippet } from "./format";
import type { Message } from "./types";

interface ComposerProps {
  /** Enter sends on desktop; on phones Enter adds a line, as in WhatsApp. */
  enterSends: boolean;
  contactName: string;
  replyingTo: Message | null;
  editing: Message | null;
  onCancelContext: () => void;
  onSend: (text: string) => void;
  onAttach: (files: File[]) => void;
}

export function Composer({
  enterSends,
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
  const context = editing ?? replyingTo;
  const canSend = text.trim().length > 0;

  useEffect(() => {
    if (editing) setText(editing.text ?? "");
  }, [editing]);

  useEffect(() => {
    if (context) inputRef.current?.focus();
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
  };

  const cancel = () => {
    if (editing) setText("");
    onCancelContext();
  };

  return (
    <form
      className="flex shrink-0 items-end gap-1.5 px-2 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:px-[7%]"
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
            onClick={() => fileRef.current?.click()}
            aria-label="Attach"
            disabled={Boolean(editing)}
            className="m-1 flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
          >
            <Plus className="size-6" />
          </button>
          <textarea
            ref={inputRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && enterSends && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              } else if (e.key === "Escape" && context) {
                cancel();
              }
            }}
            placeholder="Message"
            aria-label="Message"
            className="scrollbar-slim min-h-12 min-w-0 flex-1 resize-none bg-transparent py-3 pr-4 text-[17px] leading-6 text-foreground caret-primary outline-hidden placeholder:text-muted-foreground md:text-[15px]"
          />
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
  );
}
