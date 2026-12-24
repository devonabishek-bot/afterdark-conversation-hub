import { useState } from "react";
import { ArrowLeft, MessageSquarePlus, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatAvatar } from "./ChatAvatar";
import { FullscreenButton } from "./FullscreenButton";
import { formatListTime } from "./format";
import type { ChatFilter } from "./groups";
import type { Chat, Contact } from "./types";

interface ChatSidebarProps {
  /** Already narrowed to the chosen filter. */
  chats: Chat[];
  filter: ChatFilter;
  onFilterChange: (filter: ChatFilter) => void;
  contacts: Contact[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onSearchContacts: (query: string) => void;
  onStartNewChat: (phone: string) => void;
}

const FILTERS: { id: ChatFilter; label: string }[] = [
  { id: "dms", label: "DMs" },
  { id: "groups", label: "Approved Groups" },
];

export function ChatSidebar({
  chats,
  filter,
  onFilterChange,
  contacts,
  activeChatId,
  onSelectChat,
  onSearchContacts,
  onStartNewChat,
}: ChatSidebarProps) {
  const [query, setQuery] = useState("");
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [contactQuery, setContactQuery] = useState("");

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
    onFilterChange("dms");
    setContactQuery("");
    setNewChatOpen(false);
    updateQuery("");
  };

  if (newChatOpen) {
    const cq = contactQuery.trim().toLowerCase();
    const digits = cq.replace(/[^\d+]/g, "");
    const people = contacts
      .filter(
        (c) =>
          !cq || c.name.toLowerCase().includes(cq) || (digits !== "" && c.phone.includes(digits)),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
    const typedNumber = /^\+?\d{6,15}$/.test(digits) && !people.some((c) => c.phone === digits);

    return (
      <div className="flex h-full flex-col bg-panel" data-testid="contact-picker">
        <div className="flex h-16 shrink-0 items-center gap-2 px-2">
          <button
            type="button"
            onClick={() => {
              setNewChatOpen(false);
              setContactQuery("");
            }}
            aria-label="Back to chat list"
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface"
          >
            <ArrowLeft className="size-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-xl leading-6 font-semibold text-foreground">
              Select contact
            </h1>
            <p className="text-xs text-muted-foreground">
              {contacts.length} {contacts.length === 1 ? "contact" : "contacts"}
            </p>
          </div>
        </div>
        <div className="shrink-0 px-3 pb-3">
          <label className="flex h-12 items-center gap-3 rounded-full bg-field px-4 focus-within:ring-1 focus-within:ring-primary/60">
            <Search className="size-5 shrink-0 text-muted-foreground" />
            <input
              type="search"
              value={contactQuery}
              onChange={(e) => {
                setContactQuery(e.target.value);
                onSearchContacts(e.target.value);
              }}
              placeholder="Search name or number"
              aria-label="Search name or number"
              className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-hidden placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
            />
          </label>
        </div>
        <ul className="scrollbar-slim min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[max(1rem,env(safe-area-inset-bottom))]">
          {typedNumber && (
            <li>
              <button
                type="button"
                onClick={() => startChat(digits)}
                className="flex w-full items-center gap-3.5 px-3 py-2.5 text-left transition-colors hover:bg-surface/60"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <MessageSquarePlus className="size-5" />
                </span>
                <span className="min-w-0 truncate text-base text-foreground">
                  Start chat with {digits}
                </span>
              </button>
            </li>
          )}
          {people.map((contact) => (
            <li key={contact.id}>
              <button
                type="button"
                onClick={() => startChat(contact.phone)}
                className="flex w-full items-center gap-3.5 px-3 py-2.5 text-left transition-colors hover:bg-surface/60"
              >
                <ChatAvatar name={contact.name} src={contact.avatarUrl} className="size-11" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base leading-5.5 font-medium text-foreground">
                    {contact.name}
                  </span>
                  <span className="block truncate text-sm leading-5 text-muted-foreground">
                    {contact.about ?? contact.phone}
                  </span>
                </span>
              </button>
            </li>
          ))}
          {people.length === 0 && !typedNumber && (
            <li className="px-6 py-10 text-center text-sm text-muted-foreground">
              No contacts found
            </li>
          )}
        </ul>
      </div>
    );
  }

  return (
    <div className="relative flex h-full flex-col bg-panel">
      <div className="flex h-16 shrink-0 items-center justify-between pr-2 pl-4">
        <h1 className="text-[26px] font-bold tracking-tight text-foreground">WhatsApp</h1>
        {/* On wide screens an open chat already shows this button in its header. */}
        <FullscreenButton className={cn(activeChatId && "md:hidden")} />
      </div>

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

      <div role="group" aria-label="Chat filter" className="flex shrink-0 gap-2 px-3 pb-2">
        {FILTERS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => onFilterChange(id)}
            aria-pressed={filter === id}
            className="rounded-full bg-field px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors aria-pressed:bg-primary/20 aria-pressed:text-primary"
          >
            {label}
          </button>
        ))}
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
                  {chat.lastMessage ?? (chat.isGroup ? "No messages yet" : chat.phone)}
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
            <p>
              {q
                ? "No chats found"
                : filter === "groups"
                  ? "No approved groups yet. Approve one in Settings."
                  : "No chats yet"}
            </p>
            {q && filter === "dms" && (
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
        onClick={() => setNewChatOpen(true)}
        aria-label="New chat"
        className="absolute right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg transition-transform hover:brightness-110 active:scale-95"
      >
        <MessageSquarePlus className="size-6" />
      </button>
    </div>
  );
}
