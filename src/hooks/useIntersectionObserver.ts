"use client";
import { useEffect, useState, type RefObject } from "react";

export type UseIntersectionObserverOptions = {
  threshold?: number | number[];
  root?: Element | null;
  rootMargin?: string;
  freezeOnceVisible?: boolean;
};

/**
 * Generic hook for observing element visibility using IntersectionObserver.
 * Can be used for lazy loading, infinite scroll, analytics, video autoplay, etc.
 *
 * @param elementRef - Ref to the element to observe
 * @param options - IntersectionObserver options
 * @returns IntersectionObserverEntry or undefined if not yet observed
 */
export function useIntersectionObserver<T extends Element = Element>(
  elementRef: RefObject<T | null>,
  {
    threshold = 0,
    root = null,
    rootMargin = "0px",
    freezeOnceVisible = false,
  }: UseIntersectionObserverOptions = {}
): IntersectionObserverEntry | undefined {
  const [entry, setEntry] = useState<IntersectionObserverEntry>();

  const frozen = entry?.isIntersecting && freezeOnceVisible;

  useEffect(() => {
    const element = elementRef.current;
    if (!("IntersectionObserver" in window)) return;
    if (frozen || !element) return;

    const observer = new IntersectionObserver(([element]) => setEntry(element), {
      threshold,
      root,
      rootMargin,
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, root, rootMargin, frozen, elementRef.current]);

  return entry;
}
