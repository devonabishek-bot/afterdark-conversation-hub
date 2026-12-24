import { useState } from "react";

export type ActionState = "idle" | "busy" | "done" | "error";

/** Tracks a callback that may return a promise, for button spinners and errors. */
export function useAsyncAction() {
  const [state, setState] = useState<ActionState>("idle");
  const run = async (action: () => void | Promise<void>) => {
    setState("busy");
    try {
      await action();
      setState("done");
    } catch {
      setState("error");
    }
  };
  return { state, run };
}
