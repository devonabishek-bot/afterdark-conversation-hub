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
    <div className="relative flex h-full flex-col bg-panel">
      <div className="flex h-16 shrink-0 items-center px-4">
        <h1 className="text-[26px] font-bold tracking-tight text-foreground">Chats</h1>
      </div>

      {newChatOpen && (
        <form
          className="flex shrink-0 items-center gap-2 px-3 pb-3"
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
            className="h-11 min-w-0 flex-1 rounded-full bg-field px-4 text-base text-foreground outline-hidden placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary/60"
          />
          <button
            type="submit"
            disabled={!phone.trim()}
            className="h-11 shrink-0 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity disabled:opacity-40"
          >
            Start chat
          </button>
        </form>
      )}

      <div className="shrink-0 px-3 pb-3">
        <label className="flex h-12 items-center gap-3 rounded-full bg-field px-4 focus-within:ring-1 focus-within:ring-primary/60">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            placeholder="Search or start a new chat"
            aria-label="Search contacts"
            className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-hidden placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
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

      <ul className="scrollbar-slim min-h-0 flex-1 overflow-y-auto overscroll-contain pb-24">
        {visible.map((chat) => (
          <li key={chat.id}>
            <button
              type="button"
              onClick={() => onSelectChat(chat.id)}
              aria-current={chat.id === activeChatId ? "true" : undefined}
              className={cn(
                "flex w-full items-center gap-3.5 pl-3 text-left transition-colors hover:bg-surface/60",
                chat.id === activeChatId && "md:bg-field md:hover:bg-field",
              )}
            >
              <ChatAvatar name={chat.name} src={chat.avatarUrl} className="size-13 text-xl" />
              <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 py-3.5 pr-4">
                <span className="truncate text-[17px] leading-5.5 font-medium text-foreground">
                  {chat.name}
                </span>
                <span
                  suppressHydrationWarning
                  className={cn(
                    "text-xs",
                    chat.unreadCount ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  {chat.lastMessageAt ? formatListTime(chat.lastMessageAt) : ""}
                </span>
                <span className="truncate text-[15px] leading-5 text-muted-foreground">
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

      <button
        type="button"
        onClick={() => setNewChatOpen((v) => !v)}
        aria-label="New chat"
        aria-expanded={newChatOpen}
        className="absolute right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg transition-transform hover:brightness-110 active:scale-95"
      >
        <MessageSquarePlus className="size-6" />
      </button>
    </div>
  );
}
