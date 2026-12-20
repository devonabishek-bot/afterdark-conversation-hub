import { useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChatUI } from "@/components/chat/ChatUI";
import { messageSnippet } from "@/components/chat/format";
import { createSampleData, SAMPLE_CONTACTS, SAMPLE_STICKERS } from "@/components/chat/sample-data";
import type { Chat, Message, MessageKind } from "@/components/chat/types";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dark Chat — clean messaging UI" },
      {
        name: "description",
        content: "A crisp dark-mode chat interface with replies, reactions, stickers and edits.",
      },
      { property: "og:title", content: "Dark Chat — clean messaging UI" },
      {
        property: "og:description",
        content: "A crisp dark-mode chat interface with replies, reactions, stickers and edits.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function kindOf(file: File): MessageKind {
  if (file.type === "image/webp") return "sticker";
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  return "document";
}

/**
 * Preview wiring only: keeps sample chats in component state so every prop and
 * handler of <ChatUI /> can be tried. Swap these handlers for your own.
 */
function Index() {
  const [sample] = useState(createSampleData);
  const [chats, setChats] = useState<Chat[]>(sample.chats);
  const [messages, setMessages] = useState<Message[]>(sample.messages);
  const [activeChatId, setActiveChatId] = useState<string | null>("amma");
  const [seenEnabled, setSeenEnabled] = useState(false);
  const nextId = useRef(1);

  const chatsWithPreview = useMemo(
    () =>
      chats.map((chat) => {
        const last = messages.filter((m) => m.chatId === chat.id).at(-1);
        return last
          ? { ...chat, lastMessage: messageSnippet(last), lastMessageAt: last.timestamp }
          : chat;
      }),
    [chats, messages],
  );

  const append = (chatId: string, replyToId: string | undefined, parts: Partial<Message>[]) => {
    setMessages((prev) => {
      const replied = replyToId ? prev.find((m) => m.id === replyToId) : undefined;
      const chatName = chats.find((c) => c.id === chatId)?.name ?? "";
      const added = parts.map((part, i): Message => ({
        id: `local-${nextId.current++}`,
        chatId,
        fromMe: true,
        timestamp: Date.now(),
        status: "sent",
        ...part,
        ...(replied && i === 0
          ? {
              quoted: {
                id: replied.id,
                senderName: replied.fromMe ? "You" : chatName,
                text: messageSnippet(replied),
              },
            }
          : {}),
      }));
      return [...prev, ...added];
    });
  };

  const patch = (id: string, change: (m: Message) => Message) =>
    setMessages((prev) => prev.map((m) => (m.id === id ? change(m) : m)));

  return (
    <ChatUI
      chats={chatsWithPreview}
      activeChatId={activeChatId}
      messages={messages}
      seenEnabled={seenEnabled}
      onToggleSeen={() => setSeenEnabled((v) => !v)}
      onSelectChat={(id) => {
        setActiveChatId(id);
        if (id) setChats((prev) => prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)));
      }}
      onSendMessage={(chatId, text, replyToId) => append(chatId, replyToId, [{ text }])}
      onSendMedia={(chatId, files, replyToId) =>
        append(
          chatId,
          replyToId,
          files.map((file) => ({
            kind: kindOf(file),
            mediaUrl: URL.createObjectURL(file),
            fileName: file.name,
          })),
        )
      }
      onReact={(id, emoji) =>
        patch(id, (m) => {
          const reactions = m.reactions ?? [];
          const mine = reactions.find((r) => r.byMe);
          const cleared = reactions
            .map((r) => (r.byMe ? { emoji: r.emoji, count: r.count - 1 } : r))
            .filter((r) => r.count > 0);
          if (mine?.emoji === emoji) return { ...m, reactions: cleared };
          const hasEmoji = cleared.some((r) => r.emoji === emoji);
          return {
            ...m,
            reactions: hasEmoji
              ? cleared.map((r) =>
                  r.emoji === emoji ? { emoji, count: r.count + 1, byMe: true } : r,
                )
              : [...cleared, { emoji, count: 1, byMe: true }],
          };
        })
      }
      onEditMessage={(id, text) => patch(id, (m) => ({ ...m, text, edited: true }))}
      onDeleteMessage={(id) => patch(id, (m) => ({ ...m, deleted: true }))}
      onSearchContacts={() => {}}
      contacts={SAMPLE_CONTACTS}
      stickers={SAMPLE_STICKERS}
      onSendSticker={(chatId, sticker, replyToId) =>
        append(chatId, replyToId, [{ kind: "sticker", mediaUrl: sticker.url }])
      }
      onStartNewChat={(phone) => {
        const existing = chats.find((c) => c.phone === phone);
        const id = existing?.id ?? `new-${nextId.current++}`;
        const name = SAMPLE_CONTACTS.find((c) => c.phone === phone)?.name ?? phone;
        if (!existing) setChats((prev) => [{ id, name, phone }, ...prev]);
        setActiveChatId(id);
      }}
    />
  );
}
