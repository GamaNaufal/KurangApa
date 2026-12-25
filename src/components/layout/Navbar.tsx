"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/layout/BrandLogo";

export const NAV_ITEMS = [
  { href: "/trends", label: "Tren Pasar" },
  { href: "/analyzer", label: "Cek Skill & CV" },
  { href: "/methodology", label: "Cara Kerja" },
  { href: "/learn", label: "Program Belajar" },
] as const;

interface PillInsets {
  left: number;
  right: number;
}

interface SpringState {
  left: number;
  right: number;
  vLeft: number;
  vRight: number;
  targetLeft: number;
  targetRight: number;
  rafId: number | null;
  lastTime: number;
  initialized: boolean;
}

let lastDesktopPill: PillInsets | null = null;

const LEAD_STIFFNESS = 430;
const LEAD_DAMPING = 32;
const TRAIL_STIFFNESS = 270;
const TRAIL_DAMPING = 29;
const MAX_STEP_SEC = 1 / 120;
const MAX_DT_SEC = 0.032;
const SETTLE_EPS = 0.15;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function formatClipPath(left: number, right: number): string {
  return `inset(0px ${Math.max(0, right).toFixed(2)}px 0px ${Math.max(0, left).toFixed(2)}px round 12px)`;
}

function measureInsets(
  container: HTMLElement,
  item: HTMLElement
): PillInsets | null {
  const cRect = container.getBoundingClientRect();
  const iRect = item.getBoundingClientRect();
  if (cRect.width <= 0 || iRect.width <= 0) return null;
  return {
    left: Math.max(0, iRect.left - cRect.left),
    right: Math.max(0, cRect.width - (iRect.left - cRect.left + iRect.width)),
  };
}

function createSpring(initial?: PillInsets | null): SpringState {
  return {
    left: initial?.left ?? 0,
    right: initial?.right ?? 0,
    vLeft: 0,
    vRight: 0,
    targetLeft: initial?.left ?? 0,
    targetRight: initial?.right ?? 0,
    rafId: null,
    lastTime: 0,
    initialized: Boolean(initial),
  };
}

function animateSpringTo(
  state: SpringState,
  el: HTMLSpanElement | null,
  targetLeft: number,
  targetRight: number,
  immediate: boolean
) {
  state.targetLeft = targetLeft;
  state.targetRight = targetRight;

  if (immediate || !state.initialized || prefersReducedMotion() || !el) {
    if (state.rafId !== null) {
      window.cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
    state.left = targetLeft;
    state.right = targetRight;
    state.vLeft = 0;
    state.vRight = 0;
    state.initialized = true;
    if (el) el.style.clipPath = formatClipPath(targetLeft, targetRight);
    return;
  }

  if (state.rafId !== null) return;

  state.lastTime = performance.now();

  const tick = (now: number) => {
    const rawDt = Math.max(0, (now - state.lastTime) / 1000);
    state.lastTime = now;
    let remaining = Math.min(rawDt, MAX_DT_SEC);

    const movingRight = state.targetLeft >= state.left;
    const kLeft = movingRight ? TRAIL_STIFFNESS : LEAD_STIFFNESS;
    const dLeft = movingRight ? TRAIL_DAMPING : LEAD_DAMPING;
    const kRight = movingRight ? LEAD_STIFFNESS : TRAIL_STIFFNESS;
    const dRight = movingRight ? LEAD_DAMPING : TRAIL_DAMPING;

    while (remaining > 0) {
      const dt = Math.min(remaining, MAX_STEP_SEC);
      const aLeft =
        (state.targetLeft - state.left) * kLeft - state.vLeft * dLeft;
      const aRight =
        (state.targetRight - state.right) * kRight - state.vRight * dRight;
      state.vLeft += aLeft * dt;
      state.vRight += aRight * dt;
      state.left += state.vLeft * dt;
      state.right += state.vRight * dt;
      remaining -= dt;
    }

    const doneLeft =
      Math.abs(state.targetLeft - state.left) < SETTLE_EPS &&
      Math.abs(state.vLeft) < SETTLE_EPS;
    const doneRight =
      Math.abs(state.targetRight - state.right) < SETTLE_EPS &&
      Math.abs(state.vRight) < SETTLE_EPS;

    if (doneLeft && doneRight) {
      state.left = state.targetLeft;
      state.right = state.targetRight;
      state.vLeft = 0;
      state.vRight = 0;
      el.style.clipPath = formatClipPath(state.left, state.right);
      state.rafId = null;
      return;
    }

    el.style.clipPath = formatClipPath(state.left, state.right);
    state.rafId = window.requestAnimationFrame(tick);
  };

  state.rafId = window.requestAnimationFrame(tick);
}

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [hoverVisible, setHoverVisible] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const activePillRef = useRef<HTMLSpanElement>(null);
  const hoverPillRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const activeSpringRef = useRef<SpringState | null>(null);
  const hoverSpringRef = useRef<SpringState | null>(null);

  const getActiveSpring = useCallback(() => {
    if (!activeSpringRef.current) {
      activeSpringRef.current = createSpring(lastDesktopPill);
    }
    return activeSpringRef.current;
  }, []);

  const getHoverSpring = useCallback(() => {
    if (!hoverSpringRef.current) {
      hoverSpringRef.current = createSpring(null);
    }
    return hoverSpringRef.current;
  }, []);

  const routeActiveHref =
    NAV_ITEMS.find(
      (item) =>
        pathname === item.href ||
        (item.href === "/learn" && pathname.startsWith("/learn/"))
    )?.href ?? "";
  const effectiveActiveHref = pendingHref ?? routeActiveHref;

  useEffect(() => {
    if (pendingHref && pendingHref === routeActiveHref) {
      const t = window.setTimeout(() => setPendingHref(null), 0);
      return () => window.clearTimeout(t);
    }
  }, [pendingHref, routeActiveHref]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const syncActivePill = useCallback(
    (targetHref: string, immediate: boolean) => {
      const rail = railRef.current;
      const pillEl = activePillRef.current;
      if (!rail || !pillEl) return;

      if (!targetHref) {
        pillEl.style.opacity = "0";
        return;
      }

      const itemEl = itemRefs.current.get(targetHref);
      if (!itemEl) return;

      const measured = measureInsets(rail, itemEl);
      if (!measured) return;

      const spring = getActiveSpring();
      const shouldSnap = immediate || !lastDesktopPill;
      lastDesktopPill = measured;
      pillEl.style.opacity = "1";
      animateSpringTo(
        spring,
        pillEl,
        measured.left,
        measured.right,
        shouldSnap
      );
    },
    [getActiveSpring]
  );

  useLayoutEffect(() => {
    syncActivePill(effectiveActiveHref, false);
  }, [effectiveActiveHref, syncActivePill]);

  useEffect(() => {
    const onResize = () => syncActivePill(effectiveActiveHref, true);
    window.addEventListener("resize", onResize);

    const rail = railRef.current;
    let observer: ResizeObserver | null = null;
    let lastWidth = rail ? rail.getBoundingClientRect().width : 0;
    if (rail && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        const w = rail.getBoundingClientRect().width;
        if (Math.abs(w - lastWidth) > 0.5) {
          lastWidth = w;
          syncActivePill(effectiveActiveHref, true);
        }
      });
      observer.observe(rail);
    }

    return () => {
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
    };
  }, [effectiveActiveHref, syncActivePill]);

  useEffect(() => {
    const aSpring = activeSpringRef.current;
    const hSpring = hoverSpringRef.current;
    return () => {
      if (aSpring?.rafId != null) window.cancelAnimationFrame(aSpring.rafId);
      if (hSpring?.rafId != null) window.cancelAnimationFrame(hSpring.rafId);
    };
  }, []);

  const moveHoverPill = useCallback(
    (target: HTMLAnchorElement, isActive: boolean) => {
      const rail = railRef.current;
      if (!rail || isActive) {
        setHoverVisible(false);
        return;
      }
      const measured = measureInsets(rail, target);
      if (!measured) return;
      const wasHidden = !hoverVisible;
      setHoverVisible(true);
      animateSpringTo(
        getHoverSpring(),
        hoverPillRef.current,
        measured.left,
        measured.right,
        wasHidden
      );
    },
    [getHoverSpring, hoverVisible]
  );

  const initialClip = lastDesktopPill
    ? formatClipPath(lastDesktopPill.left, lastDesktopPill.right)
    : undefined;
  const onAnalyzer = pathname === "/analyzer";

  return (
    <header
      className={`sticky top-0 z-30 w-full border-b backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow] duration-200 ${
        scrolled
          ? "bg-white/75 border-[var(--color-border)]/75 shadow-[0_6px_24px_-18px_rgba(9,9,11,0.22)]"
          : "bg-white/60 border-white/40"
      }`}
    >
      <div className="mx-auto grid h-14 max-w-[1280px] grid-cols-[auto_auto] items-center justify-between px-4 sm:px-6 lg:h-16 lg:grid-cols-[180px_1fr_180px] lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[44px] w-fit items-center rounded-[12px] shrink-0"
          aria-label="KurangApa Beranda"
          onClick={() => {
            setMenuOpen(false);
            setPendingHref("");
          }}
        >
          <span className="hidden sm:inline-flex">
            <BrandLogo variant="dark" size="md" />
          </span>
          <span className="inline-flex sm:hidden">
            <BrandLogo variant="dark" size="sm" />
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex justify-center"
        >
          <div
            ref={railRef}
            onMouseLeave={() => setHoverVisible(false)}
            className="relative flex items-center gap-0.5 rounded-[16px] border border-white/70 bg-white/55 p-1 ring-1 ring-[var(--color-border)]/70 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_2px_rgba(9,9,11,0.04)] shrink-0"
          >
            <span
              ref={hoverPillRef}
              aria-hidden="true"
              className={`absolute inset-y-1 inset-x-0 pointer-events-none bg-white/60 transition-opacity duration-150 ka-sliding-pill ${
                hoverVisible ? "opacity-100" : "opacity-0"
              }`}
            />

            <span
              ref={activePillRef}
              data-testid="desktop-sliding-pill"
              aria-hidden="true"
              style={{
                opacity: 0,
                ...(initialClip ? { clipPath: initialClip } : {}),
              }}
              className="absolute inset-y-1 inset-x-0 pointer-events-none bg-white/95 shadow-[0_1px_3px_rgba(9,9,11,0.10)] transition-opacity duration-150 ka-sliding-pill"
            >
              <span className="block h-full w-full relative">
                <span className="absolute bottom-0 inset-x-0 h-[2px] bg-[var(--color-accent)]" />
              </span>
            </span>

            {NAV_ITEMS.map((item) => {
              const isRouteCurrent = pathname === item.href;
              const isVisuallyActive = effectiveActiveHref === item.href;

              return (
                <Link
                  key={item.href}
                  ref={(el) => {
                    if (el) itemRefs.current.set(item.href, el);
                    else itemRefs.current.delete(item.href);
                  }}
                  href={item.href}
                  aria-current={isRouteCurrent ? "page" : undefined}
                  onMouseEnter={(e) =>
                    moveHoverPill(e.currentTarget, isVisuallyActive)
                  }
                  onFocus={(e) =>
                    moveHoverPill(e.currentTarget, isVisuallyActive)
                  }
                  onClick={() => {
                    setHoverVisible(false);
                    if (!isRouteCurrent) setPendingHref(item.href);
                  }}
                  className={`relative z-10 inline-flex min-h-[40px] items-center rounded-[12px] px-4 text-sm font-medium whitespace-nowrap transition-colors duration-150 shrink-0 ${
                    isVisuallyActive
                      ? "text-[var(--color-ink)]"
                      : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="hidden lg:flex justify-end">
          <Link
            href="/analyzer"
            aria-current={onAnalyzer ? "page" : undefined}
            onClick={(e) => {
              if (onAnalyzer) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              } else {
                setPendingHref("/analyzer");
              }
            }}
            className="btn-primary w-[142px] whitespace-nowrap shrink-0"
          >
            Cek Skill-mu
          </Link>
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          className="inline-flex lg:hidden min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[14px] border border-[var(--color-border)]/80 bg-white/65 px-3 text-sm font-medium text-[var(--color-ink)] backdrop-blur-md hover:border-[var(--color-border-strong)]"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <svg
            viewBox="0 0 20 20"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {menuOpen ? (
              <>
                <line x1="5" y1="5" x2="15" y2="15" />
                <line x1="15" y1="5" x2="5" y2="15" />
              </>
            ) : (
              <>
                <line x1="3.5" y1="6" x2="16.5" y2="6" />
                <line x1="3.5" y1="10" x2="16.5" y2="10" />
                <line x1="3.5" y1="14" x2="16.5" y2="14" />
              </>
            )}
          </svg>
          <span>{menuOpen ? "Tutup" : "Menu"}</span>
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-[var(--color-border)]/70 bg-white/85 px-4 pb-5 pt-3 backdrop-blur-xl backdrop-saturate-150 ka-drawer-enter"
        >
          <nav aria-label="Navigasi seluler" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[44px] items-center justify-between rounded-[14px] px-4 text-[0.9375rem] font-medium transition-colors ${
                    active
                      ? "bg-[var(--color-surface-recessed)] text-[var(--color-ink)]"
                      : "text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)]"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      className="h-2 w-2 rounded-full bg-[var(--color-accent)]"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
            <div className="mt-2 pt-2 border-t border-[var(--color-border)]">
              <Link
                href="/analyzer"
                onClick={() => setMenuOpen(false)}
                className="btn-primary w-full"
              >
                Cek Skill-mu
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
