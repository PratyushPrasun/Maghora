"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useReducedMotionPref } from "./useMotionPreferences";

interface HoldToConfirmButtonProps {
  onConfirm: () => void | Promise<void>;
  /** Duration in milliseconds the user must hold continuously. */
  holdDurationMs?: number;
  disabled?: boolean;
  isLoading?: boolean;
  label?: string;
  holdingLabel?: string;
  icon?: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}

/**
 * Deliberate continuous hold-to-confirm button for destructive or irreversible
 * admin operations ONLY.
 * - Shows a smooth progress fill while held.
 * - Cancels immediately if released early or pointer leaves the button.
 * - Supports accessible keyboard hold via Space or Enter.
 * - Respects prefers-reduced-motion (uses crisp progress fill without bounce).
 */
export function HoldToConfirmButton({
  onConfirm,
  holdDurationMs = 1200,
  disabled = false,
  isLoading = false,
  label = "Hold to Confirm",
  holdingLabel = "Keep holding...",
  icon,
  className,
  ariaLabel,
}: HoldToConfirmButtonProps) {
  const prefersReduced = useReducedMotionPref();
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const confirmedRef = useRef(false);

  const cancelHold = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    startTimeRef.current = null;
    confirmedRef.current = false;
    setIsHolding(false);
    setProgress(0);
  }, []);

  const step = useCallback(() => {
    if (startTimeRef.current === null) return;
    const elapsed = performance.now() - startTimeRef.current;
    const pct = Math.min(1, elapsed / holdDurationMs);
    setProgress(pct);

    if (pct >= 1) {
      if (!confirmedRef.current) {
        confirmedRef.current = true;
        setIsHolding(false);
        setProgress(1);
        Promise.resolve(onConfirm()).finally(() => {
          cancelHold();
        });
      }
      return;
    }

    rafRef.current = requestAnimationFrame(step);
  }, [holdDurationMs, onConfirm, cancelHold]);

  const startHold = useCallback(() => {
    if (disabled || isLoading || confirmedRef.current) return;
    cancelHold();
    setIsHolding(true);
    startTimeRef.current = performance.now();
    rafRef.current = requestAnimationFrame(step);
  }, [disabled, isLoading, cancelHold, step]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.repeat) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      startHold();
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!confirmedRef.current) {
        cancelHold();
      }
    }
  };

  return (
    <button
      type="button"
      disabled={disabled || isLoading}
      aria-label={ariaLabel || `${label} (press and hold for ${(holdDurationMs / 1000).toFixed(1)} seconds)`}
      aria-busy={isLoading}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={cancelHold}
      className={cn(
        "relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-lg h-10 px-4 text-sm font-medium bg-destructive text-destructive-foreground shadow-sm transition-transform select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none touch-none",
        !prefersReduced && isHolding && "scale-[0.985]",
        className
      )}
    >
      {/* Continuous progress fill layer */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 bg-black/30"
        style={{
          width: `${progress * 100}%`,
          transition: isHolding ? "none" : "width 180ms ease-out",
        }}
      />

      <span className="relative z-10 inline-flex items-center gap-2">
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          icon
        )}
        <span>{isLoading ? "Processing..." : isHolding ? holdingLabel : label}</span>
      </span>
    </button>
  );
}
