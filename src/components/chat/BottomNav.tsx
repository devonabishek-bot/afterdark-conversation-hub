import { MessageCircle, Settings, User, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BottomTab } from "./types";

interface BottomNavProps {
  active: BottomTab;
  onChange: (tab: BottomTab) => void;
  /** Hide when a chat thread is open on mobile. */
  hidden?: boolean;
}

const TABS: { id: BottomTab; label: string; icon: typeof MessageCircle }[] = [
  { id: "chats", label: "Chats", icon: MessageCircle },
  { id: "contacts", label: "Contacts", icon: Users },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "profile", label: "Profile", icon: User },
];

export function BottomNav({ active, onChange, hidden }: BottomNavProps) {
  return (
    <nav
      aria-label="Main"
      className={cn(
        "absolute inset-x-0 bottom-0 z-30 flex border-t border-border/80 bg-panel pb-[env(safe-area-inset-bottom)] transition-transform duration-300",
        hidden && "max-md:translate-y-full max-md:pointer-events-none",
      )}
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
            <Icon className={cn("size-6", isActive && "fill-primary/20")} strokeWidth={isActive ? 2.25 : 1.75} />
            {label}
          </button>
        );
      })}
    </nav>
  );
}
