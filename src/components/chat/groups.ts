import type { Chat, Group, GroupMember } from "./types";

export type ChatFilter = "dms" | "groups";

/** Chats for one filter pill. A group shows only while it is approved. */
export function inboxChats(chats: Chat[], groups: Group[], filter: ChatFilter): Chat[] {
  if (filter === "dms") return chats.filter((c) => !c.isGroup);
  const approved = new Set(groups.filter((g) => g.enabled).map((g) => g.id));
  return chats.filter((c) => c.isGroup && approved.has(c.id));
}

/** The cached push name, or the JID / `@lid` when there is none. */
export function memberName(member: GroupMember): string {
  return member.pushName?.trim() || member.id;
}

const rank = (member: GroupMember) =>
  member.role === "superadmin" ? 0 : member.role === "admin" ? 1 : 2;

export function sortMembers(members: GroupMember[]): GroupMember[] {
  return [...members].sort(
    (a, b) => rank(a) - rank(b) || memberName(a).localeCompare(memberName(b)),
  );
}
