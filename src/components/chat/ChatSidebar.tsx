import { useState } from "react";
import { MessageSquarePlus, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatAvatar } from "./ChatAvatar";
import { formatListTime } from "./format";
import type { Chat } from "./types";

interface ChatSidebarProps {
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onSearchContacts: (query: string) => void;
  onStartNewChat: (phone: string) => void;
}

export function ChatSidebar({
  chats,
  activeChatId,
  onSelectChat,
  onSearchContacts,
  onStartNewChat,
}: ChatSidebarProps) {
  const [query, setQuery] = useState("");
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [phone, setPhone] = useState("");

  const q = query.trim().toLowerCase();
  const visible = q
    ? chats.filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q))
    : chats;

  const updateQuery = (value: string) => {
    setQuery(value);
    onSearchContacts(value);
  };

  const startChat = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onStartNewChat(trimmed);
    setPhone("");
    setNewChatOpen(false);
    updateQuery("");
  };

  return (
    <div className="flex h-full flex-col bg-panel">
      <div className="flex h-15 shrink-0 items-center justify-between pr-2 pl-4">
        <h1 className="text-[22px] font-bold tracking-tight text-foreground">Chats</h1>
        <button
          type="button"
          onClick={() => setNewChatOpen((v) => !v)}
          aria-label="New chat"
          aria-expanded={newChatOpen}
          className={cn(
            "flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground",
            newChatOpen && "bg-surface text-primary",
          )}
        >
          <MessageSquarePlus className="size-5" />
        </button>
      </div>

      {newChatOpen && (
        <form
          className="flex shrink-0 items-center gap-2 px-3 pb-2"
          onSubmit={(e) => {
            e.preventDefault();
            startChat(phone);
          }}
        >
          <input
            type="tel"
            autoFocus
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone number"
            aria-label="Phone number"
            className="h-9 min-w-0 flex-1 rounded-full bg-surface px-4 text-sm text-foreground outline-hidden placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary/60"
          />
          <button
            type="submit"
            disabled={!phone.trim()}
            className="h-9 shrink-0 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-40"
          >
            Start chat
          </button>
        </form>
      )}

      <div className="shrink-0 px-3 pb-2">
        <label className="flex h-9 items-center gap-3 rounded-full bg-surface px-3.5 focus-within:ring-1 focus-within:ring-primary/60">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            placeholder="Search or start a new chat"
            aria-label="Search contacts"
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-hidden placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => updateQuery("")}
              aria-label="Clear search"
              className="shrink-0 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </label>
      </div>

      <ul className="scrollbar-slim min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
        {visible.map((chat) => (
          <li key={chat.id}>
            <button
              type="button"
              onClick={() => onSelectChat(chat.id)}
              aria-current={chat.id === activeChatId ? "true" : undefined}
              className={cn(
                "flex w-full items-center gap-3 pl-3 text-left transition-colors hover:bg-surface",
                chat.id === activeChatId && "md:bg-field md:hover:bg-field",
              )}
            >
              <ChatAvatar name={chat.name} src={chat.avatarUrl} className="size-12 text-lg" />
              <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-0.5 border-b border-border py-3 pr-3">
                <span className="truncate text-base leading-5 text-foreground">{chat.name}</span>
                <span
                  suppressHydrationWarning
                  className={cn(
                    "text-xs",
                    chat.unreadCount ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  {chat.lastMessageAt ? formatListTime(chat.lastMessageAt) : ""}
                </span>
                <span className="truncate text-sm leading-5 text-muted-foreground">
                  {chat.lastMessage ?? chat.phone}
                </span>
                {chat.unreadCount ? (
                  <span className="flex h-5 min-w-5 items-center justify-center justify-self-end rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">
                    {chat.unreadCount}
                  </span>
                ) : (
                  <span />
                )}
              </span>
            </button>
          </li>
        ))}
        {visible.length === 0 && (
          <li className="px-6 py-10 text-center text-sm text-muted-foreground">
            <p>{q ? "No chats found" : "No chats yet"}</p>
            {q && (
              <button
                type="button"
                onClick={() => startChat(query)}
                className="mt-3 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                Start chat with “{query.trim()}”
              </button>
            )}
          </li>
        )}
      </ul>
    </div>
  );
}
