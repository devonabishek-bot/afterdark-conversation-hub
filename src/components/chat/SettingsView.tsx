import { RefreshCw, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatAvatar } from "./ChatAvatar";
import { useAsyncAction } from "./useAsyncAction";
import type { Group } from "./types";

interface SettingsViewProps {
  groups: Group[];
  onRefreshGroups: () => void | Promise<void>;
  onToggleGroup: (groupId: string, enabled: boolean) => void | Promise<void>;
  onClearDisabledGroupCache: () => void | Promise<void>;
}

function GroupRow({
  group,
  onToggle,
}: {
  group: Group;
  onToggle: SettingsViewProps["onToggleGroup"];
}) {
  const toggle = useAsyncAction();
  return (
    <li className="flex items-center gap-3 px-3 py-2.5">
      <ChatAvatar name={group.name} src={undefined} className="size-11" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-base leading-5.5 font-medium text-foreground">{group.name}</p>
        <p className="flex items-center gap-2 text-sm leading-5 text-muted-foreground">
          {group.enabled && (
            <span className="rounded-full bg-primary/15 px-2 text-xs font-semibold text-primary">
              Active
            </span>
          )}
          {group.memberCount !== undefined && <span>{group.memberCount} members</span>}
        </p>
        {toggle.state === "error" && (
          <p role="alert" className="text-xs text-destructive">
            Couldn't save. Try again.
          </p>
        )}
      </div>
      <button
        type="button"
        disabled={toggle.state === "busy"}
        onClick={() => toggle.run(() => onToggle(group.id, !group.enabled))}
        aria-label={`${group.enabled ? "Disable" : "Approve"} ${group.name}`}
        className={cn(
          "h-9 shrink-0 rounded-full px-4 text-sm font-medium transition-colors disabled:opacity-50",
          group.enabled
            ? "bg-field text-foreground hover:bg-accent"
            : "bg-primary text-primary-foreground hover:brightness-110",
        )}
      >
        {group.enabled ? "Disable" : "Approve"}
      </button>
    </li>
  );
}

export function SettingsView({
  groups,
  onRefreshGroups,
  onToggleGroup,
  onClearDisabledGroupCache,
}: SettingsViewProps) {
  const refresh = useAsyncAction();
  const clear = useAsyncAction();

  return (
    <div className="flex h-full flex-col bg-panel">
      <div className="flex h-16 shrink-0 items-center px-4">
        <h1 className="text-[26px] font-bold tracking-tight text-foreground">Settings</h1>
      </div>
      <div className="scrollbar-slim min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4">
        <section aria-labelledby="approved-groups">
          <div className="px-4 pb-3">
            <h2 id="approved-groups" className="text-base font-semibold text-foreground">
              Approved Groups
            </h2>
            <p className="pb-3 text-sm text-muted-foreground">
              Only approved groups appear in your chats, with messages from the moment you approve.
            </p>
            <button
              type="button"
              disabled={refresh.state === "busy"}
              onClick={() => refresh.run(onRefreshGroups)}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-field text-sm font-medium text-primary transition-colors hover:bg-accent disabled:opacity-50"
            >
              <RefreshCw className={cn("size-4", refresh.state === "busy" && "animate-spin")} />
              Refresh Group List
            </button>
            {(refresh.state === "done" || refresh.state === "error") && (
              <p role="status" className="pt-2 text-center text-xs text-muted-foreground">
                {refresh.state === "done"
                  ? "Group list is up to date"
                  : "Couldn't refresh. Try again."}
              </p>
            )}
          </div>
          <ul>
            {groups.map((group) => (
              <GroupRow key={group.id} group={group} onToggle={onToggleGroup} />
            ))}
            {groups.length === 0 && (
              <li className="px-6 py-8 text-center text-sm text-muted-foreground">
                No groups yet. Tap Refresh Group List.
              </li>
            )}
          </ul>
          <div className="px-4 pt-4">
            <button
              type="button"
              disabled={clear.state === "busy"}
              onClick={() => clear.run(onClearDisabledGroupCache)}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-border text-sm font-medium text-destructive transition-colors hover:bg-surface disabled:opacity-50"
            >
              <Trash2 className="size-4" />
              Clear Disabled Group Cache
            </button>
            {(clear.state === "done" || clear.state === "error") && (
              <p role="status" className="pt-2 text-center text-xs text-muted-foreground">
                {clear.state === "done" ? "Cache cleared" : "Couldn't clear. Try again."}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
