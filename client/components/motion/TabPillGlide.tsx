"use client";

import React, { useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useReducedMotionPref } from "./useMotionPreferences";

export interface TabPillItem<T extends string = string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  count?: number;
  ariaLabel?: string;
}

interface TabPillGlideProps<T extends string = string> {
  items: TabPillItem<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  orientation?: "horizontal" | "vertical";
  ariaLabel: string;
  className?: string;
  buttonClassName?: string;
  activeButtonClassName?: string;
  inactiveButtonClassName?: string;
  pillClassName?: string;
}

/**
 * Accessible tab/filter group with a smooth sliding active pill (`layoutId`).
 * Supports arrow-key, Home, and End keyboard navigation and reduced motion.
 */
export function TabPillGlide<T extends string = string>({
  items,
  value,
  onChange,
  layoutId,
  orientation = "horizontal",
  ariaLabel,
  className,
  buttonClassName,
  activeButtonClassName = "text-[#F8EEDC]",
  inactiveButtonClassName = "text-[#33251F]/80 hover:text-[#702C32]",
  pillClassName = "bg-[#702C32] shadow-xs",
}: TabPillGlideProps<T>) {
  const prefersReduced = useReducedMotionPref();
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    const isHorizontal = orientation === "horizontal";
    const nextKey = isHorizontal ? "ArrowRight" : "ArrowDown";
    const prevKey = isHorizontal ? "ArrowLeft" : "ArrowUp";

    let nextIndex: number | null = null;
    if (e.key === nextKey) {
      nextIndex = (index + 1) % items.length;
    } else if (e.key === prevKey) {
      nextIndex = (index - 1 + items.length) % items.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = items.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const target = items[nextIndex];
      onChange(target.value);
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      aria-orientation={orientation}
      className={cn(
        orientation === "horizontal"
          ? "flex items-center gap-1.5 flex-wrap"
          : "flex flex-col gap-1.5",
        className
      )}
    >
      {items.map((item, idx) => {
        const isActive = item.value === value;
        return (
          <button
            key={item.value}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={item.ariaLabel}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(item.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              "relative inline-flex items-center justify-center gap-2 rounded-full px-3.5 py-2 text-xs font-serif font-bold uppercase tracking-wider transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#702C32]/50 focus-visible:ring-offset-1",
              isActive ? activeButtonClassName : inactiveButtonClassName,
              buttonClassName
            )}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 420, damping: 34, mass: 0.7 }
                }
                className={cn("absolute inset-0 rounded-full -z-0", pillClassName)}
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-2 whitespace-nowrap">
              {item.icon}
              <span>{item.label}</span>
              {typeof item.count === "number" && (
                <span
                  className={cn(
                    "text-[10px] px-1.5 py-0.5 rounded-full font-sans font-bold leading-none",
                    isActive
                      ? "bg-white/20 text-current"
                      : "bg-[#EEDEC4]/70 text-[#702C32]"
                  )}
                >
                  {item.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
