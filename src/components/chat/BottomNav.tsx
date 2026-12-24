import { MessageCircle, Settings, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BottomTab } from "./types";

interface BottomNavProps {
  active: BottomTab;
  onChange: (tab: BottomTab) => void;
}

const TABS: { id: BottomTab; label: string; icon: typeof MessageCircle }[] = [
  { id: "chats", label: "Chats", icon: MessageCircle },
  { id: "contacts", label: "Contacts", icon: Users },
  { id: "settings", label: "Settings", icon: Settings },
];

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Main"
      className="flex shrink-0 border-t border-border/80 bg-panel pb-[env(safe-area-inset-bottom)]"
    >
      {TABS.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition-colors",
              isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon
              className={cn("size-6", isActive && "fill-primary/20")}
              strokeWidth={isActive ? 2.25 : 1.75}
            />
            {label}
          </button>
        );
      })}
    </nav>
  );
}
