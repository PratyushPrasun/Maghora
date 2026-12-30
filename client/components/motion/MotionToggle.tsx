"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useReducedMotionPref } from "./useMotionPreferences";

interface MotionToggleProps {
  checked: boolean;
  onCheckedChange: (nextChecked: boolean) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
  ariaLabel?: string;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Accessible toggle switch with a subtle squash-and-stretch thumb spring.
 * Preserves keyboard activation (Space/Enter) and focus-visible rings.
 */
export function MotionToggle({
  checked,
  onCheckedChange,
  disabled = false,
  label,
  description,
  ariaLabel,
  size = "sm",
  className,
}: MotionToggleProps) {
  const prefersReduced = useReducedMotionPref();

  const dims =
    size === "md"
      ? { track: "h-6 w-11", thumb: "h-5 w-5", offset: 20 }
      : { track: "h-5 w-9", thumb: "h-4 w-4", offset: 16 };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel || label || "Toggle switch"}
      disabled={disabled}
      onClick={() => {
        if (!disabled) onCheckedChange(!checked);
      }}
      className={cn(
        "group inline-flex items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none",
        className
      )}
    >
      <span
        className={cn(
          "relative inline-flex shrink-0 items-center rounded-full p-0.5 transition-colors duration-200",
          dims.track,
          checked
            ? "bg-[#536B42] shadow-inner"
            : "bg-[#D9C8AE] group-hover:bg-[#CEB99A]"
        )}
      >
        <motion.span
          layout={false}
          initial={false}
          animate={{
            x: checked ? dims.offset : 0,
            scaleX: prefersReduced ? 1 : [1, 1.28, 0.92, 1],
            scaleY: prefersReduced ? 1 : [1, 0.82, 1.06, 1],
          }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : {
                  x: { type: "spring", stiffness: 520, damping: 30, mass: 0.6 },
                  scaleX: { duration: 0.28, ease: "easeOut" },
                  scaleY: { duration: 0.28, ease: "easeOut" },
                }
          }
          className={cn(
            "pointer-events-none block rounded-full bg-white shadow-sm",
            dims.thumb
          )}
        />
      </span>
      {(label || description) && (
        <span className="flex flex-col text-left leading-tight">
          {label && (
            <span className="text-xs font-semibold text-foreground">{label}</span>
          )}
          {description && (
            <span className="text-[10px] text-muted-foreground">{description}</span>
          )}
        </span>
      )}
    </button>
  );
}
