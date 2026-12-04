"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Smoothly interpolates a numeric value using requestAnimationFrame and cubic ease-out.
 * Starts from 0 on mount when initialFromZero is true, and transitions from the
 * current displayed value whenever target changes.
 */
export function useAnimatedNumber(
  target: number,
  duration = 550,
  initialFromZero = true
): number {
  const initialValue = initialFromZero ? 0 : target;
  const [displayValue, setDisplayValue] = useState<number>(initialValue);
  const currentRef = useRef<number>(initialValue);

  useEffect(() => {
    if (!Number.isFinite(target)) {
      return;
    }

    const startValue = currentRef.current;
    if (startValue === target) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    const effectiveDuration = prefersReducedMotion ? 0 : duration;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress =
        effectiveDuration <= 0
          ? 1
          : Math.min(1, (now - startTime) / effectiveDuration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = startValue + (target - startValue) * eased;

      currentRef.current = nextValue;
      setDisplayValue(nextValue);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        currentRef.current = target;
        setDisplayValue(target);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, duration]);

  return displayValue;
}
