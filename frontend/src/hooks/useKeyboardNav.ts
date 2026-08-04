import { useEffect } from "react";

interface KeyboardNavHandlers {
  onUp?: () => void;
  onDown?: () => void;
  onLeft?: () => void;
  onRight?: () => void;
  enabled?: boolean;
}

export function useKeyboardNav({ onUp, onDown, onLeft, onRight, enabled = true }: KeyboardNavHandlers) {
  useEffect(() => {
    if (!enabled) return;

    const handler = (e: KeyboardEvent) => {
      // Don't hijack arrow keys while someone's typing in an input/textarea.
      const target = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA"].includes(target.tagName)) return;

      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          onUp?.();
          break;
        case "ArrowDown":
          e.preventDefault();
          onDown?.();
          break;
        case "ArrowLeft":
          onLeft?.();
          break;
        case "ArrowRight":
          onRight?.();
          break;
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onUp, onDown, onLeft, onRight, enabled]);
}
