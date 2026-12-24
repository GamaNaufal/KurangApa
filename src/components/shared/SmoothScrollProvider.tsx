"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

function shouldPreventSmoothScroll(node: HTMLElement): boolean {
  return Boolean(
    node.closest(
      "[data-lenis-prevent], [data-lenis-prevent-wheel], [role='dialog'], [role='listbox']"
    )
  );
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const prevPathRef = useRef<string | null>(pathname);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const motionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    let bodyObserver: ResizeObserver | null = null;

    function destroyLenis() {
      bodyObserver?.disconnect();
      bodyObserver = null;
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    }

    function syncDimensionsIfNeeded(instance: Lenis | null) {
      if (!instance || !instance.dimensions) return;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      if (
        docHeight !== instance.dimensions.scrollHeight ||
        winHeight !== instance.dimensions.height
      ) {
        instance.dimensions.onWrapperResize();
        instance.dimensions.onContentResize();
      }
    }

    function initLenis() {
      destroyLenis();
      if (motionQuery?.matches) return;

      const instance = new Lenis({
        autoRaf: true,
        lerp: 0.09,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.95,
        autoResize: true,
        allowNestedScroll: true,
        anchors: { offset: -80 },
        prevent: shouldPreventSmoothScroll,
        virtualScroll: () => {
          syncDimensionsIfNeeded(lenisRef.current);
          return true;
        },
      });

      lenisRef.current = instance;

      if (typeof ResizeObserver !== "undefined" && document.body) {
        bodyObserver = new ResizeObserver(() => {
          syncDimensionsIfNeeded(lenisRef.current);
        });
        bodyObserver.observe(document.body);
      }
    }

    initLenis();

    const handleMotionChange = () => initLenis();
    motionQuery?.addEventListener?.("change", handleMotionChange);

    return () => {
      motionQuery?.removeEventListener?.("change", handleMotionChange);
      destroyLenis();
    };
  }, []);

  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    const currentLenis = lenisRef.current;
    if (currentLenis) {
      currentLenis.scrollTo(0, { immediate: true });
      const rafId = window.requestAnimationFrame(() => {
        currentLenis.dimensions?.resize?.();
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return <>{children}</>;
}
