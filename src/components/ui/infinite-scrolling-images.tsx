"use client";

import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentPropsWithoutRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

export interface InfiniteScrollingImagesItem {
  alt?: string;
  caption?: string;
  src: string;
}

export interface InfiniteScrollingImagesProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** Enable automatic frame progression. @default false */
  autoplay?: boolean;
  /** Controlled frame index; may exceed the item count to loop continuously. */
  index?: number;
  onIndexChange?: (index: number) => void;
  onItemClick?: (item: InfiniteScrollingImagesItem, index: number) => void;
  /** Match gallery gestures to the layout without blocking page scrolling. */
  interactionAxis?: "horizontal" | "vertical";
  /** Leave page scrolling available in the empty space around the cards. */
  wheelOnCardsOnly?: boolean;
  /** Seconds between auto-advance steps when autoplay is enabled. @default 3 */
  autoplayIntervalSeconds?: number;
  /** Vertical spacing between cards in pixels or a percentage of card height. @default -30 */
  frameOffset?: number | `${number}%`;
  /** Number of visible cards (excluding buffered cards). @default 3 */
  framesVisible?: number;
  /** Cards to display in an infinite loop. */
  items: InfiniteScrollingImagesItem[];
  /** Whether ArrowUp / ArrowDown keys should move frames. @default true */
  keyboardControls?: boolean;
  /** Minimum ms between frame updates while scrolling. @default 75 */
  minUpdateInterval?: number;
  /** Number of cards rendered before/after visible range. @default 8 */
  renderBuffer?: number;
  /** Scroll delta threshold before moving to next frame. @default 40 */
  scrollThreshold?: number;
}

const REMOTE_IMAGE_SRC = /^https?:\/\//;

function isRemoteImageSrc(src: string): boolean {
  return REMOTE_IMAGE_SRC.test(src);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function wrapIndex(index: number, length: number): number {
  return ((index % length) + length) % length;
}

function InfiniteScrollingImages({
  autoplay = false,
  index: controlledIndex,
  onIndexChange,
  onItemClick,
  interactionAxis = "vertical",
  wheelOnCardsOnly = false,
  autoplayIntervalSeconds = 3,
  className,
  frameOffset = -30,
  framesVisible = 3,
  items,
  keyboardControls = true,
  minUpdateInterval = 75,
  renderBuffer = 8,
  scrollThreshold = 40,
  ...props
}: InfiniteScrollingImagesProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const [isCardHovered, setIsCardHovered] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const currentIndex = controlledIndex ?? internalIndex;
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollAccumulatorRef = useRef(0);
  // Allow the first gesture to advance immediately.
  const lastUpdateTimeRef = useRef(0);
  const touchOnCardRef = useRef(false);
  const touchStartRef = useRef({ x: 0, y: 0 });

  const updateFrame = useCallback(
    (delta: number) => {
      if (items.length === 0 || delta === 0) {
        return;
      }
      const next = currentIndex + delta;
      setInternalIndex(next);
      onIndexChange?.(next);
    },
    [items.length, currentIndex, onIndexChange]
  );

  const flushScrollAccumulator = useCallback(() => {
    const now = Date.now();
    const elapsed = now - lastUpdateTimeRef.current;

    if (Math.abs(scrollAccumulatorRef.current) < scrollThreshold) {
      return;
    }

    if (elapsed < minUpdateInterval) {
      return;
    }

    const delta = scrollAccumulatorRef.current > 0 ? 1 : -1;
    updateFrame(delta);
    scrollAccumulatorRef.current = 0;
    lastUpdateTimeRef.current = now;
  }, [minUpdateInterval, scrollThreshold, updateFrame]);

  useEffect(() => {
    if (!keyboardControls) {
      return;
    }

    const container = containerRef.current;
    if (!container) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable=\"true\"]")) return;
      const nextKeys = interactionAxis === "horizontal" ? ["ArrowRight"] : ["ArrowDown", "ArrowRight"];
      const previousKeys = interactionAxis === "horizontal" ? ["ArrowLeft"] : ["ArrowUp", "ArrowLeft"];
      if (nextKeys.includes(event.key) || previousKeys.includes(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        updateFrame(nextKeys.includes(event.key) ? 1 : -1);
      }
    };
    container.addEventListener("keydown", onKeyDown);
    return () => container.removeEventListener("keydown", onKeyDown);
  }, [keyboardControls, interactionAxis, updateFrame]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const trackHover = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      setIsCardHovered(event.target instanceof Element && !!event.target.closest('[data-gallery-card][data-active="true"]'));
    };
    const leave = () => setIsCardHovered(false);
    const down = (event: PointerEvent) => {
      if (event.pointerType === "touch") setIsTouching(true);
    };
    const release = () => setIsTouching(false);
    container.addEventListener("pointerover", trackHover);
    container.addEventListener("pointermove", trackHover);
    container.addEventListener("pointerleave", leave);
    container.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      container.removeEventListener("pointerover", trackHover);
      container.removeEventListener("pointermove", trackHover);
      container.removeEventListener("pointerleave", leave);
      container.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, []);

  useEffect(() => {
    if (!autoplay || reducedMotion || isCardHovered || isTouching || items.length === 0) {
      return;
    }

    const intervalMs = Math.max(0.25, autoplayIntervalSeconds) * 1000;
    const intervalId = window.setInterval(() => {
      if (!document.hidden) updateFrame(1);
    }, intervalMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [autoplay, autoplayIntervalSeconds, items.length, reducedMotion, isCardHovered, isTouching, updateFrame]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      if (wheelOnCardsOnly && !(event.target instanceof Element && event.target.closest("[data-gallery-card]"))) return;
      const horizontal = interactionAxis === "horizontal";
      if (horizontal && !event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      event.stopPropagation();
      const delta = horizontal ? (event.shiftKey ? event.deltaY : event.deltaX) : event.deltaY;
      if (Math.sign(delta) !== Math.sign(scrollAccumulatorRef.current)) scrollAccumulatorRef.current = 0;
      scrollAccumulatorRef.current += delta * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? container.clientHeight : 1);
      flushScrollAccumulator();
    };

    const onTouchStart = (event: TouchEvent) => {
      touchOnCardRef.current = event.touches.length === 1 && event.target instanceof Element && !!event.target.closest("[data-gallery-card]");
      const touch = event.touches[0];
      if (touch) touchStartRef.current = { x: touch.clientX, y: touch.clientY };
      scrollAccumulatorRef.current = 0;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (touchOnCardRef.current && event.touches.length === 1 && interactionAxis === "vertical") event.preventDefault();
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (!touchOnCardRef.current) return;
      touchOnCardRef.current = false;
      const touch = event.changedTouches[0];
      if (!touch) return;
      const dx = touchStartRef.current.x - touch.clientX;
      const dy = touchStartRef.current.y - touch.clientY;
      const horizontal = interactionAxis === "horizontal" || Math.abs(dx) > Math.abs(dy);
      const delta = horizontal ? dx : dy;
      const crossDelta = horizontal ? dy : dx;
      if (Math.abs(delta) >= scrollThreshold && Math.abs(delta) > Math.abs(crossDelta)) {
        event.preventDefault();
        updateFrame(delta > 0 ? 1 : -1);
      }
    };

    container.addEventListener("wheel", onWheel, { passive: false });
    container.addEventListener("touchstart", onTouchStart, { passive: false });
    container.addEventListener("touchmove", onTouchMove, { passive: false });
    container.addEventListener("touchend", onTouchEnd, { passive: false });

    return () => {
      container.removeEventListener("wheel", onWheel);
      container.removeEventListener("touchstart", onTouchStart);
      container.removeEventListener("touchmove", onTouchMove);
      container.removeEventListener("touchend", onTouchEnd);
    };
  }, [flushScrollAccumulator, interactionAxis, scrollThreshold, updateFrame, wheelOnCardsOnly]);

  const safeFramesVisible = Math.max(1, framesVisible);
  const safeRenderBuffer = Math.max(0, Math.floor(renderBuffer));
  const start = currentIndex - safeRenderBuffer;
  const end = currentIndex + safeFramesVisible + safeRenderBuffer;
  const visibleCards: Array<{ imageIndex: number; index: number }> = [];

  for (let index = start; index <= end; index += 1) {
    visibleCards.push({
      imageIndex: wrapIndex(index, items.length),
      index,
    });
  }

  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden",
        className
      )}
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label="Album ảnh kỷ niệm"
      aria-roledescription="carousel"
      {...props}
    >
      <div className="relative flex h-full w-full items-center justify-center">
        {visibleCards.map((card) => {
          const item = items[card.imageIndex];
          if (!item) {
            return null;
          }

          const offsetIndex = card.index - currentIndex;
          const blur = currentIndex > card.index ? 2 : 0;
          const opacity = currentIndex > card.index ? 0 : 1;
          const scale = clamp(1 - offsetIndex * 0.08, 0.08, 2);
          const depth = Math.min(Math.max(offsetIndex, 0), safeFramesVisible);
          const y = typeof frameOffset === "number" ? depth * frameOffset : `${depth * parseFloat(frameOffset)}%`;
          const active = offsetIndex === 0;

          return (
            <motion.button
              type="button"
              data-gallery-card
              data-active={active ? "true" : undefined}
              aria-label={`Xem toàn bộ ảnh: ${item.alt ?? card.imageIndex + 1}`}
              aria-hidden={!active}
              tabIndex={active ? 0 : -1}
              onClick={() => onItemClick?.(item, card.imageIndex)}
              animate={{
                scale,
                y,
                transition: reducedMotion ? { duration: 0 } : {
                  damping: 20,
                  mass: 0.5,
                  stiffness: 250,
                  type: "spring",
                },
              }}
              className="infinite-gallery-card absolute overflow-hidden rounded-lg shadow-2xl"
              initial={false}
              key={card.index}
              style={{
                touchAction: interactionAxis === "horizontal" ? "pan-y pinch-zoom" : "pinch-zoom",
                filter: `blur(${blur}px)`,
                opacity,
                transitionDuration: reducedMotion ? "0ms" : "200ms",
                transitionProperty: "opacity, filter",
                transitionTimingFunction: "ease-in-out",
                willChange: "opacity, filter, transform",
                zIndex: 100 - offsetIndex,
                pointerEvents: active ? "auto" : "none",
              }}
            >
              <img
                alt={item.alt ?? ""}
                className="block h-auto w-auto"
                draggable={false}
                loading={active ? "eager" : "lazy"}
                referrerPolicy={
                  isRemoteImageSrc(item.src) ? "no-referrer" : undefined
                }
                src={item.src}
              />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export { InfiniteScrollingImages };
