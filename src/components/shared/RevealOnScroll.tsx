"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

type RevealCallback = () => void;

let sharedObserver: IntersectionObserver | null = null;
const callbackMap = new WeakMap<Element, RevealCallback>();

function getSharedObserver(): IntersectionObserver | null {
  if (
    typeof window === "undefined" ||
    typeof IntersectionObserver === "undefined"
  ) {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = callbackMap.get(entry.target);
            if (cb) {
              cb();
              callbackMap.delete(entry.target);
            }
            sharedObserver?.unobserve(entry.target);
          }
        }
      },
      {
        rootMargin: "0px 0px -32px 0px",
        threshold: 0.04,
      }
    );
  }
  return sharedObserver;
}

export interface RevealOnScrollProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

export function RevealOnScroll({
  children,
  className = "",
  delayMs = 0,
}: RevealOnScrollProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const revealNow = () => {
      node.dataset.visible = "true";
    };

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      revealNow();
      return;
    }

    const observer = getSharedObserver();
    if (!observer) {
      revealNow();
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      if (rect.top < vh + 24 && rect.bottom > -24) {
        revealNow();
        return;
      }
    }

    callbackMap.set(node, revealNow);
    observer.observe(node);

    return () => {
      callbackMap.delete(node);
      observer.unobserve(node);
    };
  }, []);

  // Identical initial attribute on server and client eliminates hydration mismatch.
  return (
    <div
      ref={containerRef}
      data-visible="false"
      className={`ka-reveal ${className}`.trim()}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}
