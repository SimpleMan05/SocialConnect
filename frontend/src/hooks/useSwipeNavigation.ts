import { useRef, type TouchEvent } from "react";

interface SwipeHandlers {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
}

const HORIZONTAL_THRESHOLD = 60;
/** if the vertical movement is this much bigger than horizontal, treat it as a vertical scroll, not a swipe */
const VERTICAL_DOMINANCE_RATIO = 1.2;

/**
 * Returns touch handlers to spread onto a container. Only fires
 * onSwipeLeft/onSwipeRight when the gesture is clearly horizontal, so it
 * doesn't fight with vertical scroll-snap between reels.
 */
export function useSwipeNavigation({ onSwipeLeft, onSwipeRight }: SwipeHandlers) {
  const startX = useRef(0);
  const startY = useRef(0);

  const onTouchStart = (e: TouchEvent) => {
    startX.current = e.touches[0].clientX;
    startY.current = e.touches[0].clientY;
  };

  const onTouchEnd = (e: TouchEvent) => {
    const deltaX = e.changedTouches[0].clientX - startX.current;
    const deltaY = e.changedTouches[0].clientY - startY.current;

    if (Math.abs(deltaY) > Math.abs(deltaX) * VERTICAL_DOMINANCE_RATIO) return;
    if (Math.abs(deltaX) < HORIZONTAL_THRESHOLD) return;

    if (deltaX < 0) onSwipeLeft?.();
    else onSwipeRight?.();
  };

  return { onTouchStart, onTouchEnd };
}
