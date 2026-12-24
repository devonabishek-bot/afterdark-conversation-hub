import type { Chat, Contact, Group, GroupMember, Message, Sticker } from "./types";

// Preview-only sample content. Replace with real props from your own data source.

const stickerSvg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 160'><circle cx='80' cy='80' r='66' fill='#ffd54a' stroke='#fff' stroke-width='8'/><circle cx='58' cy='66' r='9' fill='#3b2f1e'/><circle cx='102' cy='66' r='9' fill='#3b2f1e'/><path d='M48 94c14 26 50 26 64 0z' fill='#3b2f1e'/><path d='M60 104c12 8 28 8 40 0' stroke='#ff6b6b' stroke-width='8' stroke-linecap='round' fill='none'/></svg>`;
const STICKER_URL = `data:image/svg+xml;utf8,${encodeURIComponent(stickerSvg)}`;

const emojiSticker = (emoji: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 160'><defs><filter id='o' x='-20%' y='-20%' width='140%' height='140%'><feMorphology in='SourceAlpha' operator='dilate' radius='5' result='d'/><feFlood flood-color='white'/><feComposite in2='d' operator='in'/><feMerge><feMergeNode/><feMergeNode in='SourceGraphic'/></feMerge></filter></defs><text x='80' y='120' font-size='108' text-anchor='middle' filter='url(#o)'>${emoji}</text></svg>`,
  )}`;

export const SAMPLE_STICKERS: Sticker[] = [
  { id: "smile", url: STICKER_URL, label: "smile" },
  ...["😂", "🥰", "😎", "😭", "😡", "🤔", "🥳", "😴", "👍", "🙏", "❤️", "🔥", "🎉", "🐱", "🐶"].map(
    (emoji): Sticker => ({ id: emoji, url: emojiSticker(emoji), label: emoji }),
  ),
];

export const SAMPLE_CONTACTS: Contact[] = [
  { id: "c-amma", name: "Amma ❤️", phone: "+94714120455" },
  { id: "c-nimal", name: "Nimal Perera", phone: "+94771234567", about: "At the gym" },
  { id: "c-kasun", name: "Kasun (Office)", phone: "+94702223344", about: "Available" },
  { id: "c-dilani", name: "Dilani Fernando", phone: "+94765550101", about: "Busy" },
  { id: "c-ruwan", name: "Ruwan Silva", phone: "+94718887766", about: "Hey there!" },
  { id: "c-thaththa", name: "Thaththa", phone: "+94712345678" },
  { id: "c-sanduni", name: "Sanduni Jayasuriya", phone: "+94759990022", about: "Sleeping 😴" },
  { id: "c-malli", name: "Malli", phone: "+94773334455", about: "School" },
];

const FAMILY = "120363000000000001@g.us";
const CRICKET = "120363000000000002@g.us";
const BATCH = "120363000000000003@g.us";

export const SAMPLE_GROUPS: Group[] = [
  { id: FAMILY, name: "Family Group", memberCount: 4, enabled: true },
  { id: CRICKET, name: "Sunday Cricket", memberCount: 3, enabled: false },
  { id: BATCH, name: "Batch of 2018", memberCount: 3, enabled: false },
];

export const SAMPLE_GROUP_MEMBERS: Record<string, GroupMember[]> = {
  [FAMILY]: [
    { id: "94714120455@s.whatsapp.net", pushName: "Amma ❤️", role: "superadmin" },
    { id: "94712345678@s.whatsapp.net", pushName: "Thaththa", role: "admin" },
    { id: "94773334455@s.whatsapp.net", pushName: "Nangi" },
    { id: "184467230011223@lid" },
  ],
  [CRICKET]: [
    { id: "94771234567@s.whatsapp.net", pushName: "Nimal Perera", role: "superadmin" },
    { id: "94718887766@s.whatsapp.net", pushName: "Ruwan Silva" },
    { id: "94761112233@s.whatsapp.net" },
  ],
  [BATCH]: [
    { id: "94765550101@s.whatsapp.net", pushName: "Dilani Fernando", role: "superadmin" },
    { id: "94759990022@s.whatsapp.net", pushName: "Sanduni", role: "admin" },
    { id: "99120045500871@lid" },
  ],
};

/** Members without an entry here have no profile picture. */
export const SAMPLE_AVATARS: Record<string, string> = {
  "94714120455@s.whatsapp.net": emojiSticker("🌺"),
  "94771234567@s.whatsapp.net": emojiSticker("🏏"),
};

export function createSampleData(): { chats: Chat[]; messages: Message[] } {
  const at = (day: number, h: number, m: number) => new Date(2026, 11, day, h, m).getTime();

  const chats: Chat[] = [
    {
      id: "amma",
      name: "Amma ❤️",
      phone: "+94714120455",
      isOnline: false,
      pinned: true,
      lastStatus: "delivered",
    },
    {
      id: "nimal",
      name: "Nimal Perera",
      phone: "+94771234567",
      isOnline: true,
      unreadCount: 2,
    },
    { id: "office", name: "Kasun (Office)", phone: "+94702223344", isOnline: false },
    ...SAMPLE_GROUPS.map((g): Chat => ({ id: g.id, name: g.name, phone: g.id, isGroup: true })),
  ];

  const messages: Message[] = [
    {
      id: "a1",
      chatId: "amma",
      fromMe: false,
      timestamp: at(20, 19, 2),
      text: "Did you eat dinner?",
    },
    {
      id: "a2",
      chatId: "amma",
      fromMe: true,
      timestamp: at(20, 19, 5),
      text: "Yes, just finished. Rice and curry 😋",
      status: "read",
      reactions: [{ emoji: "❤️", count: 1 }],
    },
    {
      id: "a3",
      chatId: "amma",
      fromMe: false,
      timestamp: at(20, 19, 6),
      text: "Good. Call me when you get home.",
      edited: true,
    },
    {
      id: "a4",
      chatId: "amma",
      fromMe: true,
      timestamp: at(21, 0, 21),
      text: "Hii",
      status: "delivered",
    },
    {
      id: "a5",
      chatId: "amma",
      fromMe: true,
      timestamp: at(21, 0, 22),
      kind: "sticker",
      mediaUrl: STICKER_URL,
      status: "delivered",
    },
    {
      id: "a5b",
      chatId: "amma",
      fromMe: false,
      timestamp: at(21, 0, 22),
      kind: "sticker",
      mediaUrl: STICKER_URL,
    },
    { id: "a6", chatId: "amma", fromMe: false, timestamp: at(21, 0, 22), text: "Hello" },
    {
      id: "a7",
      chatId: "amma",
      fromMe: false,
      timestamp: at(21, 0, 23),
      text: "Still awake?",
      deleted: true,
    },
    {
      id: "a8",
      chatId: "amma",
      fromMe: true,
      timestamp: at(21, 0, 24),
      text: "I'll call you tomorrow morning 🙂",
      status: "sent",
      quoted: { id: "a3", senderName: "Amma ❤️", text: "Good. Call me when you get home." },
      reactions: [{ emoji: "👍", count: 1, byMe: true }],
    },
    {
      id: "a9",
      chatId: "amma",
      fromMe: false,
      timestamp: at(21, 1, 10),
      kind: "image",
      mediaExpired: true,
    },
    {
      id: "n1",
      chatId: "nimal",
      fromMe: false,
      timestamp: at(20, 16, 40),
      text: "Machan, match tomorrow?",
    },
    {
      id: "n2",
      chatId: "nimal",
      fromMe: false,
      timestamp: at(20, 16, 41),
      text: "We need one more player",
    },
    {
      id: "o1",
      chatId: "office",
      fromMe: true,
      timestamp: at(18, 9, 12),
      text: "Sent the report.",
      status: "read",
    },
    {
      id: "o2",
      chatId: "office",
      fromMe: false,
      timestamp: at(18, 9, 30),
      text: "Got it, thanks!",
    },
    {
      id: "f1",
      chatId: FAMILY,
      fromMe: false,
      senderName: "Nangi",
      timestamp: at(21, 12, 0),
      kind: "image",
      mediaUrl: "https://picsum.photos/seed/family/400/300",
      text: "Weekend picnic!",
    },
    {
      id: "f2",
      chatId: FAMILY,
      fromMe: true,
      timestamp: at(21, 12, 5),
      text: "I'll bring the drinks",
      status: "delivered",
      receipts: [
        {
          participantId: "94714120455@s.whatsapp.net",
          name: "Amma ❤️",
          deliveredAt: at(21, 12, 5),
          readAt: at(21, 12, 9),
        },
        {
          participantId: "94712345678@s.whatsapp.net",
          name: "Thaththa",
          deliveredAt: at(21, 12, 6),
        },
        { participantId: "184467230011223@lid", name: "184467230011223@lid" },
      ],
    },
    {
      id: "f3",
      chatId: FAMILY,
      fromMe: true,
      timestamp: at(21, 12, 7),
      kind: "image",
      viewOnce: true,
      status: "delivered",
      receipts: [
        {
          participantId: "94773334455@s.whatsapp.net",
          name: "Nangi",
          deliveredAt: at(21, 12, 7),
          readAt: at(21, 12, 30),
        },
        {
          participantId: "94714120455@s.whatsapp.net",
          name: "Amma ❤️",
          deliveredAt: at(21, 12, 8),
        },
      ],
    },
  ];

  return { chats, messages };
}
