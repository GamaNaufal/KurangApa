"use client";

import React, { useEffect, useRef, type ReactNode } from "react";

interface BaseParallaxProps {
  children?: ReactNode;
  className?: string;
}

interface HeroParallaxProps extends BaseParallaxProps {
  mode: "hero";
  /** Scroll distance (px) over which the motion eases from 0 -> 1. */
  distance?: number;
  /** Maximum vertical shift in px at progress = 1. */
  shiftY?: number;
  /** Starting scale at scrollY = 0 (default 1). */
  scaleFrom?: number;
  /** Ending scale at progress = 1 (default 1). */
  scaleTo?: number;
  /** Ending opacity at progress = 1 (omit to keep opacity unchanged). */
  fadeTo?: number;
}

interface RangeParallaxProps extends BaseParallaxProps {
  mode?: "range";
  /** Vertical drift amplitude in px: +shiftY entering below, 0 centered, -shiftY exiting above. */
  shiftY?: number;
  /** Scale when far from viewport center (approaches 1 when centered). */
  scaleEdge?: number;
}

export type ScrollParallaxProps = HeroParallaxProps | RangeParallaxProps;

type RegistryEntry = () => void;

const activeEntries = new Set<RegistryEntry>();
let listenersBound = false;
let rafId: number | null = null;

function flushParallax() {
  rafId = null;
  for (const update of activeEntries) {
    update();
  }
}

function scheduleFlush() {
  if (rafId !== null) return;
  rafId = window.requestAnimationFrame(flushParallax);
}

function ensureGlobalListeners() {
  if (listenersBound || typeof window === "undefined") return;
  listenersBound = true;
  window.addEventListener("scroll", scheduleFlush, { passive: true });
  window.addEventListener("resize", scheduleFlush, { passive: true });
}

function teardownGlobalListenersIfIdle() {
  if (!listenersBound || activeEntries.size > 0 || typeof window === "undefined") {
    return;
  }
  window.removeEventListener("scroll", scheduleFlush);
  window.removeEventListener("resize", scheduleFlush);
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
  listenersBound = false;
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

/**
 * Lightweight GPU-only scroll-linked parallax wrapper.
 * Shares a single rAF-throttled passive scroll listener and writes transforms directly
 * to DOM refs (zero React re-renders during scroll, safe for SSR hydration).
 */
export function ScrollParallax(props: ScrollParallaxProps) {
  const { children, className = "" } = props;
  const ref = useRef<HTMLDivElement | null>(null);

  const mode = props.mode ?? "range";
  const shiftY = props.shiftY ?? (mode === "hero" ? 36 : 24);
  const distance = props.mode === "hero" ? (props.distance ?? 640) : 640;
  const scaleFrom = props.mode === "hero" ? (props.scaleFrom ?? 1) : 1;
  const scaleTo = props.mode === "hero" ? (props.scaleTo ?? 1) : 1;
  const fadeTo = props.mode === "hero" ? props.fadeTo : undefined;
  const scaleEdge = props.mode === "hero" ? 1 : (props.scaleEdge ?? 1);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof window === "undefined") return;

    const motionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    if (motionQuery?.matches) {
      node.style.transform = "";
      node.style.opacity = "";
      return;
    }

    const update = () => {
      if (mode === "hero") {
        const progress = clamp(window.scrollY / Math.max(1, distance), 0, 1);
        const y = progress * shiftY;
        const scale = scaleFrom + (scaleTo - scaleFrom) * progress;
        node.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        if (fadeTo !== undefined) {
          const opacity = 1 + (fadeTo - 1) * progress;
          node.style.opacity = opacity.toFixed(3);
        }
      } else {
        const rect = node.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const elCenter = rect.top + rect.height / 2;
        const rawProgress = (vh / 2 - elCenter) / (vh * 0.72 + rect.height * 0.35);
        const progress = clamp(rawProgress, -1, 1);
        const y = -progress * shiftY;
        const edgeMix = Math.abs(progress);
        const scale = 1 + (scaleEdge - 1) * edgeMix;
        node.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      }
    };

    const handleMotionChange = () => {
      if (motionQuery?.matches) {
        activeEntries.delete(update);
        teardownGlobalListenersIfIdle();
        node.style.transform = "";
        node.style.opacity = "";
      } else {
        activeEntries.add(update);
        ensureGlobalListeners();
        update();
      }
    };

    activeEntries.add(update);
    ensureGlobalListeners();
    update();

    motionQuery?.addEventListener?.("change", handleMotionChange);

    return () => {
      motionQuery?.removeEventListener?.("change", handleMotionChange);
      activeEntries.delete(update);
      teardownGlobalListenersIfIdle();
    };
  }, [mode, shiftY, distance, scaleFrom, scaleTo, fadeTo, scaleEdge]);

  return (
    <div
      ref={ref}
      className={className}
      style={{ willChange: fadeTo !== undefined ? "transform, opacity" : "transform" }}
    >
      {children}
    </div>
  );
}
