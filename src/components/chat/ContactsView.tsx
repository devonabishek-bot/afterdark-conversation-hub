import { useState } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { ChatAvatar } from "./ChatAvatar";
import { memberName, sortMembers } from "./groups";
import { useAsyncAction } from "./useAsyncAction";
import type { Group, GroupMember } from "./types";

interface ContactsViewProps {
  groups: Group[];
  groupMembers: Record<string, GroupMember[]>;
  onLoadGroupMembers: (groupId: string) => void | Promise<void>;
  onLoadMemberAvatar: (groupId: string, memberId: string) => void | Promise<void>;
}

function MemberRow({
  member,
  onLoadAvatar,
}: {
  member: GroupMember;
  onLoadAvatar: () => void | Promise<void>;
}) {
  const picture = useAsyncAction();
  const name = memberName(member);
  return (
    <li className="flex items-center gap-3 px-3 py-2.5">
      <ChatAvatar name={name} src={member.avatarUrl ?? undefined} className="size-11" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-base leading-5.5 font-medium text-foreground">{name}</p>
        {member.avatarUrl === null ? (
          <p className="text-xs leading-5 text-muted-foreground">No DP found</p>
        ) : !member.avatarUrl ? (
          <button
            type="button"
            disabled={picture.state === "busy"}
            onClick={() => picture.run(onLoadAvatar)}
            aria-label={`Load DP for ${name}`}
            className="text-xs leading-5 text-primary hover:underline disabled:opacity-50"
          >
            {picture.state === "busy"
              ? "Loading…"
              : picture.state === "error"
                ? "Couldn't load. Retry?"
                : "Load DP?"}
          </button>
        ) : null}
      </div>
      {member.role && (
        <span className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">
          {member.role === "superadmin" ? "Superadmin" : "Admin"}
        </span>
      )}
    </li>
  );
}

/** Members of approved groups, loaded when a group is opened. */
export function ContactsView({
  groups,
  groupMembers,
  onLoadGroupMembers,
  onLoadMemberAvatar,
}: ContactsViewProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const load = useAsyncAction();
  const approved = groups.filter((g) => g.enabled);
  const group = approved.find((g) => g.id === openId) ?? null;

  const open = (groupId: string) => {
    setOpenId(groupId);
    void load.run(() => onLoadGroupMembers(groupId));
  };

  if (group) {
    const members = groupMembers[group.id];
    return (
      <div className="flex h-full flex-col bg-panel">
        <div className="flex h-16 shrink-0 items-center gap-2 px-2">
          <button
            type="button"
            onClick={() => setOpenId(null)}
            aria-label="Back to groups"
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface"
          >
            <ArrowLeft className="size-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-xl leading-6 font-semibold text-foreground">
              {group.name}
            </h1>
            <p className="text-xs text-muted-foreground">
              Members{members ? ` · ${members.length}` : ""}
            </p>
          </div>
        </div>
        <ul className="scrollbar-slim min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4">
          {members &&
            sortMembers(members).map((member) => (
              <MemberRow
                key={member.id}
                member={member}
                onLoadAvatar={() => onLoadMemberAvatar(group.id, member.id)}
              />
            ))}
          {!members && (
            <li className="px-6 py-10 text-center text-sm text-muted-foreground">
              {load.state === "error" ? (
                <button type="button" onClick={() => open(group.id)} className="text-primary">
                  Couldn't load members. Tap to retry.
                </button>
              ) : (
                "Loading members…"
              )}
            </li>
          )}
        </ul>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-panel">
      <div className="flex h-16 shrink-0 items-center px-4">
        <h1 className="text-[26px] font-bold tracking-tight text-foreground">Contacts</h1>
      </div>
      <h2 className="shrink-0 px-4 pb-1 text-sm font-medium text-muted-foreground">
        Group members
      </h2>
      <ul className="scrollbar-slim min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4">
        {approved.map((g) => (
          <li key={g.id}>
            <button
              type="button"
              onClick={() => open(g.id)}
              className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-surface/60"
            >
              <ChatAvatar name={g.name} src={undefined} className="size-11" />
              <span className="min-w-0 flex-1 truncate text-base font-medium text-foreground">
                {g.name}
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
            </button>
          </li>
        ))}
        {approved.length === 0 && (
          <li className="px-6 py-10 text-center text-sm text-muted-foreground">
            No approved groups yet. Approve one in Settings.
          </li>
        )}
      </ul>
    </div>
  );
}
