"use client";

import React, { useEffect, useId, useRef, useState } from "react";

export interface CustomSelectOption {
  value: string;
  label: string;
  description?: string;
}

interface CustomSelectProps {
  id: string;
  ariaLabel?: string;
  options: CustomSelectOption[];
  value: string;
  onChange: (value: string) => void;
  variant?: "field" | "embedded";
  menuAlign?: "left" | "stretch";
  menuClassName?: string;
}

export function CustomSelect({
  id,
  ariaLabel,
  options,
  value,
  onChange,
  variant = "field",
  menuAlign = "stretch",
  menuClassName = "",
}: CustomSelectProps) {
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const selectedIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value)
  );
  const selectedOption = options[selectedIndex];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  function openMenu(initialIndex = selectedIndex) {
    setHighlightedIndex(initialIndex);
    setOpen(true);
  }

  function selectOption(index: number) {
    const opt = options[index];
    if (opt) onChange(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleTriggerKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        openMenu(selectedIndex);
      } else {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        openMenu(selectedIndex);
      } else {
        setHighlightedIndex(
          (prev) => (prev - 1 + options.length) % options.length
        );
      }
    } else if (event.key === "Home" && open) {
      event.preventDefault();
      setHighlightedIndex(0);
    } else if (event.key === "End" && open) {
      event.preventDefault();
      setHighlightedIndex(options.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!open) {
        openMenu(selectedIndex);
      } else {
        selectOption(highlightedIndex);
      }
    } else if (event.key === "Tab" && open) {
      setOpen(false);
    }
  }

  const triggerClass =
    variant === "embedded"
      ? "flex h-11 w-full items-center justify-between gap-2 rounded-[14px] bg-transparent pl-3.5 pr-3 text-left text-[0.9375rem] font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)]"
      : "flex h-11 w-full items-center justify-between gap-2 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] pl-3.5 pr-3 text-left text-sm font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface)]";

  const menuPositionClass =
    menuAlign === "left"
      ? "left-0 min-w-full sm:w-[360px]"
      : "left-0 right-0";

  return (
    <div ref={rootRef} className={`relative w-full ${open ? "z-40" : "z-10"}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        onClick={() => (open ? setOpen(false) : openMenu(selectedIndex))}
        onKeyDown={handleTriggerKeyDown}
        className={`${triggerClass} ${
          open && variant === "field" ? "border-[var(--color-ink)] bg-[var(--color-surface)]" : ""
        }`}
      >
        <span className="truncate">{selectedOption?.label ?? ""}</span>
        <svg
          viewBox="0 0 20 20"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`shrink-0 text-[var(--color-ink-muted)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? "rotate-180 text-[var(--color-ink)]" : ""
          }`}
        >
          <polyline points="5.5 7.5 10 12 14.5 7.5" />
        </svg>
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={id}
          data-lenis-prevent
          className={`absolute top-[calc(100%+8px)] ${menuPositionClass} max-h-[440px] overflow-y-auto rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-[0_18px_40px_-14px_rgba(9,9,11,0.18),0_2px_6px_rgba(9,9,11,0.06)] ka-popover-enter ${menuClassName}`}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightedIndex;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => selectOption(idx)}
                className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-[12px] px-3 py-1.5 text-left transition-colors duration-100 sm:min-h-[40px] ${
                  isSelected
                    ? "bg-[var(--color-surface-recessed)] text-[var(--color-ink)]"
                    : isHighlighted
                      ? "bg-[var(--color-surface-subtle)] text-[var(--color-ink)]"
                      : "text-[var(--color-ink-secondary)]"
                }`}
              >
                <div className="min-w-0">
                  <span
                    className={`block truncate text-sm ${
                      isSelected ? "font-semibold" : "font-medium"
                    }`}
                  >
                    {opt.label}
                  </span>
                  {opt.description && (
                    <span className="mt-0.5 block truncate text-xs text-[var(--color-ink-muted)]">
                      {opt.description}
                    </span>
                  )}
                </div>
                {isSelected && (
                  <svg
                    viewBox="0 0 16 16"
                    width="15"
                    height="15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0 text-[var(--color-accent)]"
                  >
                    <polyline points="3 8.5 6.5 12 13 4.5" />
                  </svg>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
