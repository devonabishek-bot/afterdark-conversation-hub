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
    <div className="shrink-0 bg-surface pb-[env(safe-area-inset-bottom)]">
      {context && (
        <div className="flex items-center gap-2 px-2 pt-2 md:px-4" data-testid="composer-context">
          <div className="flex min-w-0 flex-1 items-stretch overflow-hidden rounded-lg bg-canvas/50">
            <span aria-hidden className="w-1 shrink-0 bg-primary" />
            <div className="min-w-0 flex-1 px-3 py-1.5">
              <p className="flex items-center gap-1.5 truncate text-[13px] leading-4.5 font-medium text-primary">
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
              <p className="truncate text-[13px] leading-4.5 text-muted-foreground">
                {messageSnippet(context)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={cancel}
            aria-label={editing ? "Cancel edit" : "Cancel reply"}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-field hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>
      )}
      <form
        className="flex items-end gap-1.5 px-2 py-2 md:px-4"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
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
          className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-field hover:text-foreground disabled:opacity-40"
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
          placeholder="Type a message"
          aria-label="Message"
          className="scrollbar-slim min-h-10 min-w-0 flex-1 resize-none rounded-[20px] bg-field px-4 py-2.5 text-[15px] leading-5 text-foreground outline-hidden placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary/50"
        />
        <button
          type="submit"
          aria-label={editing ? "Save edit" : "Send"}
          disabled={!canSend}
          // Keep the keyboard open on phones when the button is tapped.
          onPointerDown={(e) => e.preventDefault()}
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-[opacity,transform] active:scale-95",
            !canSend && "opacity-40",
          )}
        >
          <SendHorizontal className="size-5" />
        </button>
      </form>
    </div>
  );
}
