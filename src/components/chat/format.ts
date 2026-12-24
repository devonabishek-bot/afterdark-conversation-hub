import type { Message } from "./types";

const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });
const dayFmt = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" });
const shortFmt = new Intl.DateTimeFormat("en-US", {
  month: "numeric",
  day: "numeric",
  year: "2-digit",
});

const DAY_MS = 86_400_000;

function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Whole days between `ts` and `now` (0 = same day, 1 = yesterday). */
export function daysAgo(ts: number, now: number): number {
  return Math.round((startOfDay(now) - startOfDay(ts)) / DAY_MS);
}

export function formatTime(ts: number): string {
  return timeFmt.format(ts);
}

export function formatDayLabel(ts: number, now: number = Date.now()): string {
  const diff = daysAgo(ts, now);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return dayFmt.format(ts);
}

export function formatListTime(ts: number, now: number = Date.now()): string {
  const diff = daysAgo(ts, now);
  if (diff === 0) return formatTime(ts);
  if (diff === 1) return "Yesterday";
  return shortFmt.format(ts);
}

export function isSticker(message: Message): boolean {
  if (message.kind === "sticker") return true;
  if (message.kind && message.kind !== "image") return false;
  return !message.text && /\.webp(\?|#|$)/i.test(message.mediaUrl ?? "");
}

export function viewOnceLabel(message: Message): string {
  if (message.kind === "video") return "Video";
  if (message.kind === "audio") return "Voice message";
  return "Photo";
}

/** One-line description of a message, for reply previews and the chat list. */
export function messageSnippet(message: Message): string {
  if (message.viewOnce && !message.deleted) return `① ${viewOnceLabel(message)}`;
  if (message.text) return message.text;
  if (isSticker(message)) return "Sticker";
  if (message.kind === "image") return "Photo";
  if (message.kind === "video") return "Video";
  if (message.kind === "document") return message.fileName ?? "Document";
  return message.deleted ? "This message was deleted" : "";
}

export function initialOf(name: string): string {
  const first = Array.from(name.trim())[0];
  return first ? first.toUpperCase() : "?";
}
