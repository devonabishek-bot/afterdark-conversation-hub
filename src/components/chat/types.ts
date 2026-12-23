export type MessageKind = "text" | "image" | "sticker" | "video" | "document" | "audio";
export type MessageStatus = "pending" | "sent" | "delivered" | "read";

export interface Reaction {
  emoji: string;
  count: number;
  /** True when the current user added this reaction. */
  byMe?: boolean;
}

export interface QuotedMessage {
  id: string;
  senderName: string;
  text: string;
  thumbnailUrl?: string;
}

export interface Message {
  id: string;
  chatId: string;
  fromMe: boolean;
  /** Milliseconds since epoch. */
  timestamp: number;
  kind?: MessageKind;
  text?: string;
  mediaUrl?: string;
  fileName?: string;
  status?: MessageStatus;
  edited?: boolean;
  deleted?: boolean;
  quoted?: QuotedMessage;
  reactions?: Reaction[];
  /** True when 24-hour view-once / ephemeral media is gone. */
  mediaExpired?: boolean;
  /** Voice-note duration in seconds. */
  duration?: number;
}

export interface Chat {
  id: string;
  name: string;
  phone: string;
  avatarUrl?: string;
  isOnline?: boolean;
  lastMessage?: string;
  lastMessageAt?: number;
  unreadCount?: number;
  /** Last outbound message delivery state for list ticks. */
  lastStatus?: MessageStatus;
  /** True when this chat is pinned. */
  pinned?: boolean;
  /** True when this is a group chat. */
  isGroup?: boolean;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  avatarUrl?: string;
  about?: string;
}

export interface Sticker {
  id: string;
  url: string;
  label?: string;
}

export type BottomTab = "chats" | "contacts" | "settings" | "profile";

export interface ChatUIProps {
  chats: Chat[];
  activeChatId: string | null;
  /** Messages of the active chat (messages of other chats are ignored). */
  messages: Message[];
  /** Controls the "Seen: ON/OFF" pill. Defaults to off. */
  seenEnabled?: boolean;
  onSelectChat: (chatId: string | null) => void;
  onSendMessage: (chatId: string, text: string, replyToId?: string) => void;
  onSendMedia: (chatId: string, files: File[], replyToId?: string) => void;
  /** Called when the user starts (message) or cancels (null) a reply. */
  onReply?: (message: Message | null) => void;
  onReact: (messageId: string, emoji: string) => void;
  onEditMessage: (messageId: string, text: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onSearchContacts: (query: string) => void;
  onStartNewChat: (phone: string) => void;
  /** People shown by the new-chat button. Defaults to the people in `chats`. */
  contacts?: Contact[];
  /** Stickers offered in the picker; the Stickers tab is hidden when empty. */
  stickers?: Sticker[];
  onSendSticker?: (chatId: string, sticker: Sticker, replyToId?: string) => void;
  onToggleSeen?: () => void;
  /**
   * Save an incoming sticker to a local favorite-stickers store.
   * Wire to your backend / filesystem endpoint as needed.
   */
  onSaveSticker?: (stickerUrl: string, messageId: string) => void;
  /**
   * Voice note ready for Baileys `ptt: true`.
   * Emits the recorded blob and duration in seconds.
   */
  onSendVoiceNote?: (chatId: string, blob: Blob, duration: number, replyToId?: string) => void;
}
