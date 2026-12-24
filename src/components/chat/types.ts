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
  /** Who sent an incoming group message. */
  senderName?: string;
  /** Sent as view once: shown as a "1" chip, never as the media itself. */
  viewOnce?: boolean;
  /** Per-participant times for an outgoing group message (the Info panel). */
  receipts?: MessageReceipt[];
}

export interface MessageReceipt {
  participantId: string;
  name: string;
  /** Milliseconds since epoch. */
  deliveredAt?: number;
  /** Read, or opened for view-once. Milliseconds since epoch. */
  readAt?: number;
}

export interface Group {
  /** Group JID (`...@g.us`); the matching chat uses the same id. */
  id: string;
  name: string;
  memberCount?: number;
  /** True when approved: only these show up in the inbox. */
  enabled: boolean;
}

export interface GroupMember {
  /** JID or `@lid`. */
  id: string;
  pushName?: string;
  role?: "admin" | "superadmin";
  /** Not set: not looked up yet. `null`: looked up, none found. */
  avatarUrl?: string | null;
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
  lastStatus?: MessageStatus | undefined;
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
  /** Every group on the account. Group chats appear only while their group is enabled. */
  groups?: Group[];
  /** "Refresh Group List" was tapped: fetch the list once. */
  onRefreshGroups?: () => void | Promise<void>;
  onToggleGroup?: (groupId: string, enabled: boolean) => void | Promise<void>;
  onClearDisabledGroupCache?: () => void | Promise<void>;
  /** Members keyed by group id; a missing key means not loaded yet. */
  groupMembers?: Record<string, GroupMember[]>;
  /** A group's Members view was opened. Cache briefly on your side. */
  onLoadGroupMembers?: (groupId: string) => void | Promise<void>;
  /** "Load DP?" was tapped. Set the member's `avatarUrl` to the picture, or `null`. */
  onLoadMemberAvatar?: (groupId: string, memberId: string) => void | Promise<void>;
}
