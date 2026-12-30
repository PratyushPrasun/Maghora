"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useReducedMotionPref } from "./useMotionPreferences";

interface OriginAwareMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
  className?: string;
  align?: "start" | "end";
  preferredSide?: "bottom" | "top";
  sideOffset?: number;
  ariaLabel?: string;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Dropdown menu panel that adapts opening direction and horizontal alignment
 * based on trigger position and available viewport space, preventing clipping.
 * Handles Escape key and outside-click dismissal cleanly.
 */
export function OriginAwareMenu({
  open,
  onOpenChange,
  triggerRef,
  children,
  className,
  align = "end",
  preferredSide = "bottom",
  sideOffset = 10,
  ariaLabel = "Dropdown menu",
}: OriginAwareMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotionPref();

  const [placement, setPlacement] = useState<{
    side: "bottom" | "top";
    align: "start" | "end";
    origin: string;
  }>({
    side: preferredSide,
    align,
    origin: preferredSide === "bottom" ? (align === "end" ? "top right" : "top left") : (align === "end" ? "bottom right" : "bottom left"),
  });

  // Compute optimal side & alignment relative to viewport edges
  useIsomorphicLayoutEffect(() => {
    if (!open || !triggerRef.current) return;

    const updatePlacement = () => {
      const triggerEl = triggerRef.current;
      if (!triggerEl) return;

      const rect = triggerEl.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const estHeight = menuRef.current?.offsetHeight || 320;
      const estWidth = menuRef.current?.offsetWidth || 290;

      const spaceBelow = vh - rect.bottom;
      const spaceAbove = rect.top;

      let nextSide: "bottom" | "top" = preferredSide;
      if (preferredSide === "bottom" && spaceBelow < estHeight + 16 && spaceAbove > spaceBelow) {
        nextSide = "top";
      } else if (preferredSide === "top" && spaceAbove < estHeight + 16 && spaceBelow > spaceAbove) {
        nextSide = "bottom";
      }

      let nextAlign: "start" | "end" = align;
      if (align === "end" && rect.right < estWidth + 12 && vw - rect.left > rect.right) {
        nextAlign = "start";
      } else if (align === "start" && vw - rect.left < estWidth + 12 && rect.right > vw - rect.left) {
        nextAlign = "end";
      }

      const originY = nextSide === "bottom" ? "top" : "bottom";
      const originX = nextAlign === "end" ? "right" : "left";

      setPlacement({
        side: nextSide,
        align: nextAlign,
        origin: `${originY} ${originX}`,
      });
    };

    updatePlacement();
    window.addEventListener("resize", updatePlacement);
    return () => window.removeEventListener("resize", updatePlacement);
  }, [open, align, preferredSide, triggerRef]);

  // Escape & outside-click dismissal
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
        triggerRef.current?.focus();
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        onOpenChange(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleMouseDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleMouseDown);
    };
  }, [open, onOpenChange, triggerRef]);

  const yOffset = placement.side === "bottom" ? 8 : -8;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={menuRef}
          role="menu"
          aria-label={ariaLabel}
          initial={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, y: yOffset, scale: 0.94 }
          }
          animate={
            prefersReduced
              ? { opacity: 1 }
              : { opacity: 1, y: 0, scale: 1 }
          }
          exit={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, y: yOffset * 0.6, scale: 0.95 }
          }
          transition={{ duration: prefersReduced ? 0.08 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          style={{
            transformOrigin: placement.origin,
            marginTop: placement.side === "bottom" ? sideOffset : undefined,
            marginBottom: placement.side === "top" ? sideOffset : undefined,
          }}
          className={cn(
            "absolute z-50",
            placement.side === "bottom" ? "top-full" : "bottom-full",
            placement.align === "end" ? "right-0" : "left-0",
            className
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
