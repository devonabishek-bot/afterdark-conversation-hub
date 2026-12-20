import { cn } from "@/lib/utils";
import { initialOf } from "./format";

interface ChatAvatarProps {
  name: string;
  src: string | undefined;
  className?: string;
}

export function ChatAvatar({ name, src, className }: ChatAvatarProps) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-base font-semibold text-primary select-none",
        className,
      )}
    >
      {src ? <img src={src} alt="" className="size-full object-cover" /> : initialOf(name)}
    </span>
  );
}
