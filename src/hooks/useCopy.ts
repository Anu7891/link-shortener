import { useCallback } from "react";
import { useToast } from "./useToast";

export function useCopy() {
  const toast = useToast();
  return useCallback(
    async (text: string, label = "Link copied") => {
      try {
        await navigator.clipboard.writeText(text);
        toast(label);
      } catch {
        toast("Couldn't access the clipboard. Copy the link manually.", "error");
      }
    },
    [toast],
  );
}
