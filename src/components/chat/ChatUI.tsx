import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { MessagesSquare } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { BottomNav } from "./BottomNav";
import { ChatHeader } from "./ChatHeader";
import { ChatSidebar } from "./ChatSidebar";
import { Composer } from "./Composer";
import { ContactsView } from "./ContactsView";
import { MessageBubble } from "./MessageBubble";
import { MessageInfoPanel } from "./MessageInfoPanel";
import { SettingsView } from "./SettingsView";
import { daysAgo, formatDayLabel } from "./format";
import { inboxChats, type ChatFilter } from "./groups";
import type { BottomTab, Chat, ChatUIProps, Message, Sticker } from "./types";

const noop = () => {};

/**
 * Pins the layout to the visible part of the screen, so the header and the
 * message bar stay in view when a phone keyboard opens (iOS does not shrink
 * the page for the keyboard on its own).
 */
interface VirtualKeyboardLike extends EventTarget {
  overlaysContent: boolean;
  readonly boundingRect: DOMRect;
}

function useVisibleViewportStyle(): CSSProperties | undefined {
  const [style, setStyle] = useState<CSSProperties>();

  useEffect(() => {
    const vv = window.visualViewport;
    const keyboard = (navigator as Navigator & { virtualKeyboard?: VirtualKeyboardLike })
      .virtualKeyboard;
    const sync = () => {
      const keyboardHeight = keyboard?.boundingRect.height ?? 0;
      // Leave pinch-zoomed pages alone.
      const zoomed = vv ? Math.abs(vv.scale - 1) > 0.01 : false;
      if (zoomed || (!vv && keyboardHeight === 0)) return setStyle(undefined);
      // The smaller of the two, so a keyboard reported both ways counts once.
      const visible = Math.min(
        vv?.height ?? window.innerHeight,
        window.innerHeight - keyboardHeight,
      );
      setStyle({
        // Low floor: a landscape keyboard leaves little room for header and message bar.
        height: Math.max(visible, 120),
        transform: `translateY(${vv?.offsetTop ?? 0}px)`,
      });
    };
    // The browser may still scroll the page to reveal the text field: undo it.
    const pinPage = () => {
      if (window.scrollY !== 0 || window.scrollX !== 0) window.scrollTo(0, 0);
    };

    // Normally the browser shrinks the page for the keyboard by itself (see the
    // viewport meta tag). In fullscreen it may not, so only then ask it to report
    // the keyboard's size and fit the layout above it here.
    const onFullscreen = () => {
      if (keyboard) keyboard.overlaysContent = Boolean(document.fullscreenElement);
      sync();
    };
    // Some phones report the keyboard late or without an event: measure again.
    let timers: number[] = [];
    const resync = () => {
      timers.forEach(window.clearTimeout);
      timers = [100, 350, 700].map((delay) => window.setTimeout(sync, delay));
    };

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    onFullscreen();
    document.addEventListener("focusin", resync);
    document.addEventListener("focusout", resync);
    vv?.addEventListener("resize", sync);
    vv?.addEventListener("scroll", sync);
    keyboard?.addEventListener("geometrychange", sync);
    window.addEventListener("resize", sync);
    window.addEventListener("scroll", pinPage);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      root.style.overflow = previousOverflow;
      timers.forEach(window.clearTimeout);
      document.removeEventListener("focusin", resync);
      document.removeEventListener("focusout", resync);
      vv?.removeEventListener("resize", sync);
      vv?.removeEventListener("scroll", sync);
      keyboard?.removeEventListener("geometrychange", sync);
      window.removeEventListener("resize", sync);
      window.removeEventListener("scroll", pinPage);
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, []);

  return style;
}

export function ChatUI({
  chats,
  activeChatId,
  messages,
  seenEnabled = false,
  onSelectChat,
  onSendMessage,
  onSendMedia,
  onReply,
  onReact,
  onEditMessage,
  onDeleteMessage,
  onSearchContacts,
  onStartNewChat,
  onToggleSeen,
  contacts,
  stickers,
  onSendSticker,
  groups = [],
  onRefreshGroups = noop,
  onToggleGroup = noop,
  onClearDisabledGroupCache = noop,
  groupMembers = {},
  onLoadGroupMembers = noop,
  onLoadMemberAvatar = noop,
}: ChatUIProps) {
  const isMobile = useIsMobile();
  const viewportStyle = useVisibleViewportStyle();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const lastChatRef = useRef<Chat | null>(null);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [editing, setEditing] = useState<Message | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [recentEmoji, setRecentEmoji] = useState<string[]>([]);
  const [tab, setTab] = useState<BottomTab>("chats");
  const [filter, setFilter] = useState<ChatFilter>("dms");
  const [infoId, setInfoId] = useState<string | null>(null);

  const people = useMemo(
    () =>
      contacts ??
      chats
        .filter((c) => !c.isGroup)
        .map((c) => ({
          id: c.id,
          name: c.name,
          phone: c.phone,
          ...(c.avatarUrl ? { avatarUrl: c.avatarUrl } : {}),
        })),
    [contacts, chats],
  );

  // A group that isn't approved can't be open either.
  const activeChat =
    [...inboxChats(chats, groups, "dms"), ...inboxChats(chats, groups, "groups")].find(
      (c) => c.id === activeChatId,
    ) ?? null;
  if (activeChat) lastChatRef.current = activeChat;
  // On phones keep the thread drawn while it slides away after Back.
  const shownChat = activeChat ?? (isMobile ? lastChatRef.current : null);
  const shownChatId = shownChat?.id ?? null;

  const thread = useMemo(
    () => (shownChatId ? messages.filter((m) => m.chatId === shownChatId) : []),
    [messages, shownChatId],
  );

  useEffect(() => {
    setReplyingTo(null);
    setEditing(null);
    setSelectedId(null);
    setInfoId(null);
  }, [activeChatId]);

  const selected = selectedId
    ? (thread.find((m) => m.id === selectedId && !m.deleted) ?? null)
    : null;

  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  const canShowInfo = (m: Message) => Boolean(shownChat?.isGroup) && m.fromMe && !m.deleted;
  const infoMessage = thread.find((m) => m.id === infoId && canShowInfo(m)) ?? null;

  // Drop a reply or edit whose message is gone or was deleted meanwhile.
  useEffect(() => {
    const alive = (m: Message | null) =>
      m === null || messages.some((x) => x.id === m.id && !x.deleted);
    if (!alive(replyingTo)) setReplyingTo(null);
    if (!alive(editing)) setEditing(null);
  }, [messages, replyingTo, editing]);

  const lastId = thread.at(-1)?.id;
  useEffect(() => {
    const el = scrollerRef.current;
    stickToBottom.current = true;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lastId, shownChatId, thread.length]);

  // Stay at the newest message when pictures finish loading or the keyboard opens.
  useEffect(() => {
    const el = scrollerRef.current;
    const content = contentRef.current;
    if (!el || !content) return;
    const observer = new ResizeObserver(() => {
      if (stickToBottom.current) el.scrollTop = el.scrollHeight;
    });
    observer.observe(el);
    observer.observe(content);
    return () => observer.disconnect();
  }, [shownChatId]);

  const startReply = (message: Message) => {
    setEditing(null);
    setReplyingTo(message);
    onReply?.(message);
  };

  const cancelContext = () => {
    if (replyingTo) onReply?.(null);
    setReplyingTo(null);
    setEditing(null);
  };

  const jumpTo = (messageId: string) => {
    document
      .getElementById(`msg-${messageId}`)
      ?.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  const handleSend = (text: string) => {
    if (!activeChat) return;
    if (editing) {
      if (text !== editing.text) onEditMessage(editing.id, text);
      setEditing(null);
      return;
    }
    onSendMessage(activeChat.id, text, replyingTo?.id);
    setReplyingTo(null);
  };

  const handleAttach = (files: File[]) => {
    if (!activeChat) return;
    onSendMedia(activeChat.id, files, replyingTo?.id);
    setReplyingTo(null);
  };

  const handleSticker = (sticker: Sticker) => {
    if (!activeChat || !onSendSticker) return;
    onSendSticker(activeChat.id, sticker, replyingTo?.id);
    setReplyingTo(null);
  };

  const slide =
    "transition-[translate,visibility] duration-300 ease-out motion-reduce:transition-none";

  return (
    <div
      style={viewportStyle}
      className="fixed inset-x-0 top-0 flex h-dvh overflow-hidden bg-canvas text-foreground"
    >
      <aside
        className={cn(
          "absolute inset-0 z-10 flex flex-col bg-panel md:static md:w-[38%] md:max-w-[420px] md:min-w-[300px] md:shrink-0 md:border-r md:border-border",
          slide,
          activeChat && "max-md:invisible max-md:-translate-x-1/4",
        )}
      >
        <div className="min-h-0 flex-1">
          {tab === "chats" ? (
            <ChatSidebar
              chats={inboxChats(chats, groups, filter)}
              filter={filter}
              onFilterChange={setFilter}
              contacts={people}
              activeChatId={activeChatId}
              onSelectChat={onSelectChat}
              onSearchContacts={onSearchContacts}
              onStartNewChat={onStartNewChat}
            />
          ) : tab === "contacts" ? (
            <ContactsView
              groups={groups}
              groupMembers={groupMembers}
              onLoadGroupMembers={onLoadGroupMembers}
              onLoadMemberAvatar={onLoadMemberAvatar}
            />
          ) : (
            <SettingsView
              groups={groups}
              onRefreshGroups={onRefreshGroups}
              onToggleGroup={onToggleGroup}
              onClearDisabledGroupCache={onClearDisabledGroupCache}
            />
          )}
        </div>
        <BottomNav active={tab} onChange={setTab} />
      </aside>

      <section
        aria-label={shownChat ? `Chat with ${shownChat.name}` : "Chat"}
        className={cn(
          "bg-doodle absolute inset-0 z-20 flex min-w-0 flex-col md:relative md:flex-1",
          slide,
          !activeChat && "max-md:invisible max-md:translate-x-full",
        )}
      >
        {shownChat ? (
          <>
            <ChatHeader
              chat={shownChat}
              memberCount={groups.find((g) => g.id === shownChat.id)?.memberCount}
              selection={
                selected
                  ? {
                      canEdit: selected.fromMe && Boolean(selected.text),
                      onCancel: () => setSelectedId(null),
                      onReply: () => {
                        startReply(selected);
                        setSelectedId(null);
                      },
                      onEdit: () => {
                        setReplyingTo(null);
                        setEditing(selected);
                        setSelectedId(null);
                      },
                      onDelete: () => {
                        onDeleteMessage(selected.id);
                        setSelectedId(null);
                      },
                      onInfo: canShowInfo(selected)
                        ? () => {
                            setInfoId(selected.id);
                            setSelectedId(null);
                          }
                        : null,
                    }
                  : null
              }
              seenEnabled={seenEnabled}
              onBack={() => onSelectChat(null)}
              onToggleSeen={onToggleSeen}
            />
            <div
              ref={scrollerRef}
              data-chat-scroller
              // A tap anywhere in the thread puts the selection away.
              onClick={() => setSelectedId(null)}
              onScroll={(e) => {
                const el = e.currentTarget;
                stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
              }}
              className="scrollbar-slim min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain"
            >
              {/* justify-end keeps a short conversation next to the message bar. */}
              <div
                ref={contentRef}
                className="flex min-h-full flex-col justify-end px-3 pt-1 pb-2 md:px-[7%]"
              >
                {thread.map((message, i) => {
                  const prev = thread[i - 1];
                  const newDay = !prev || daysAgo(prev.timestamp, message.timestamp) !== 0;
                  return (
                    <Fragment key={message.id}>
                      {newDay && (
                        <div
                          suppressHydrationWarning
                          className="mt-3 mb-1 self-center rounded-full bg-chip px-3.5 py-1.5 text-[12.5px] font-medium text-muted-foreground"
                        >
                          {formatDayLabel(message.timestamp)}
                        </div>
                      )}
                      <MessageBubble
                        message={message}
                        showTail={
                          newDay ||
                          prev?.fromMe !== message.fromMe ||
                          prev?.senderName !== message.senderName
                        }
                        selected={selected?.id === message.id}
                        onSelect={(m) => setSelectedId(m.id)}
                        onReply={startReply}
                        onReact={onReact}
                        onEdit={(m) => {
                          setReplyingTo(null);
                          setEditing(m);
                        }}
                        onDelete={onDeleteMessage}
                        onJumpTo={jumpTo}
                        onInfo={canShowInfo(message) ? (m) => setInfoId(m.id) : undefined}
                      />
                    </Fragment>
                  );
                })}
              </div>
            </div>
            <Composer
              key={shownChat.id}
              isMobile={isMobile}
              stickers={onSendSticker ? (stickers ?? []) : []}
              recentEmoji={recentEmoji}
              onUseEmoji={(emoji) =>
                setRecentEmoji((prev) => [emoji, ...prev.filter((e) => e !== emoji)].slice(0, 16))
              }
              onSendSticker={handleSticker}
              contactName={replyingTo?.senderName ?? shownChat.name}
              replyingTo={replyingTo}
              editing={editing}
              onCancelContext={cancelContext}
              onSend={handleSend}
              onAttach={handleAttach}
            />
            {infoMessage && (
              <MessageInfoPanel message={infoMessage} onClose={() => setInfoId(null)} />
            )}
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-surface text-muted-foreground">
              <MessagesSquare className="size-7" />
            </span>
            <p className="text-lg font-medium text-foreground">Select a chat</p>
            <p className="max-w-xs text-sm text-muted-foreground">
              Pick a conversation from the list to read and send messages.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
