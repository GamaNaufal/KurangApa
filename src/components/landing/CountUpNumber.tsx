"use client";

import React, { useEffect, useRef } from "react";

interface CountUpNumberProps {
  value: number;
  decimals?: number;
  suffix?: string;
  durationMs?: number;
  className?: string;
}

/**
 * Hydration-safe animated numeric counter. Renders the real final value on SSR
 * and updates DOM text smoothly via requestAnimationFrame when scrolled into view.
 */
export function CountUpNumber({
  value,
  decimals = 0,
  suffix = "",
  durationMs = 950,
  className = "",
}: CountUpNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || animatedRef.current) return;

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof IntersectionObserver === "undefined") {
      return;
    }

    let rafId = 0;

    const runAnimation = () => {
      if (animatedRef.current) return;
      animatedRef.current = true;
      const start = performance.now();
      const target = value;

      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        // Smooth cubic ease-out deceleration
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;
        el.textContent = `${current.toFixed(decimals)}${suffix}`;
        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          el.textContent = `${target.toFixed(decimals)}${suffix}`;
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          runAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, decimals, suffix, durationMs]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`.trim()}>
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
}
