"use client";

import React, { useRef, useState } from "react";
import { motion, useSpring } from "framer-motion";
import { useFinePointer, useReducedMotionPref } from "./useMotionPreferences";
import { cn } from "@/lib/utils";

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  /** Pull factor (0.1 - 0.3 recommended for subtle D2C feel). */
  strength?: number;
  /** Maximum pixel offset in any direction. */
  maxOffset?: number;
  disabled?: boolean;
}

/**
 * Subtle pointer-following magnetic wrapper for desktop CTAs.
 * Never shifts layout flow, disabled on touch devices and reduced-motion.
 */
export function MagneticButton({
  children,
  className,
  strength = 0.18,
  maxOffset = 5,
  disabled = false,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isFine = useFinePointer();
  const prefersReduced = useReducedMotionPref();
  const enabled = isFine && !prefersReduced && !disabled;

  const [isActive, setIsActive] = useState(false);

  const springConfig = { stiffness: 280, damping: 22, mass: 0.45 };
  const x = useSpring(0, springConfig);
  const y = useSpring(0, springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);

    const clampedX = Math.max(-maxOffset, Math.min(maxOffset, relX * strength));
    const clampedY = Math.max(-maxOffset, Math.min(maxOffset, relY * strength));

    x.set(clampedX);
    y.set(clampedY);
    if (!isActive) setIsActive(true);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
    setIsActive(false);
  };

  if (!enabled) {
    return <div className={cn("inline-flex", className)}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x, y }}
      className={cn("inline-flex will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}
