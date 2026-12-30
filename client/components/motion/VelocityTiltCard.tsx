"use client";

import React, { useRef, useCallback, useEffect } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useFinePointer, useReducedMotionPref } from "./useMotionPreferences";
import { cn } from "@/lib/utils";

interface VelocityTiltCardProps {
  children: React.ReactNode;
  className?: string;
  /** Maximum static tilt angle in degrees (keep restrained: 3 - 5 deg). */
  maxTilt?: number;
}

/**
 * Subtle perspective tilt card driven by pointer position and movement velocity.
 * - Keeps images crisp by using restrained rotation and hardware-accelerated transforms.
 * - Disabled on touch devices, mobile viewports, and prefers-reduced-motion.
 * - Never blocks links, buttons, or horizontal swiping.
 */
export function VelocityTiltCard({
  children,
  className,
  maxTilt = 4,
}: VelocityTiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const lastPointerRef = useRef<{ x: number; y: number; t: number } | null>(null);

  const isFine = useFinePointer();
  const prefersReduced = useReducedMotionPref();
  const enabled = isFine && !prefersReduced;

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const springConfig = { stiffness: 220, damping: 24, mass: 0.6 };
  const smoothRotateX = useSpring(rotateX, springConfig);
  const smoothRotateY = useSpring(rotateY, springConfig);

  // Subtle dynamic sheen highlight opposite the tilt
  const sheenX = useTransform(smoothRotateY, [-maxTilt, maxTilt], [20, 80]);
  const sheenY = useTransform(smoothRotateX, [-maxTilt, maxTilt], [80, 20]);
  const sheenBackground = useMotionTemplate`radial-gradient(280px circle at ${sheenX}% ${sheenY}%, rgba(232,184,78,0.45), transparent 70%)`;
  const sheenOpacity = useMotionValue(0);
  const smoothSheenOpacity = useSpring(sheenOpacity, { stiffness: 180, damping: 26 });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!enabled || !ref.current) return;

      const clientX = e.clientX;
      const clientY = e.clientY;
      const now = performance.now();

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = requestAnimationFrame(() => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        // Normalized position from -0.5 to 0.5
        const px = (clientX - rect.left) / rect.width - 0.5;
        const py = (clientY - rect.top) / rect.height - 0.5;

        // Calculate gentle velocity nudge
        let vx = 0;
        let vy = 0;
        if (lastPointerRef.current) {
          const dt = Math.max(8, now - lastPointerRef.current.t);
          vx = (clientX - lastPointerRef.current.x) / dt;
          vy = (clientY - lastPointerRef.current.y) / dt;
        }
        lastPointerRef.current = { x: clientX, y: clientY, t: now };

        const velocityBiasX = Math.max(-1.2, Math.min(1.2, vy * -0.55));
        const velocityBiasY = Math.max(-1.2, Math.min(1.2, vx * 0.55));

        const targetX = Math.max(
          -maxTilt - 1,
          Math.min(maxTilt + 1, -py * maxTilt * 2 + velocityBiasX)
        );
        const targetY = Math.max(
          -maxTilt - 1,
          Math.min(maxTilt + 1, px * maxTilt * 2 + velocityBiasY)
        );

        rotateX.set(targetX);
        rotateY.set(targetY);
        sheenOpacity.set(0.08);
      });
    },
    [enabled, maxTilt, rotateX, rotateY, sheenOpacity]
  );

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastPointerRef.current = null;
    rotateX.set(0);
    rotateY.set(0);
    sheenOpacity.set(0);
  }, [rotateX, rotateY, sheenOpacity]);

  if (!enabled) {
    return <div className={cn("h-full w-full", className)}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn("h-full w-full [perspective:900px]", className)}
    >
      <motion.div
        style={{
          rotateX: smoothRotateX,
          rotateY: smoothRotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative h-full w-full will-change-transform rounded-xl sm:rounded-2xl"
      >
        {children}
        {/* Very subtle pointer-tracked surface highlight */}
        <motion.div
          aria-hidden="true"
          style={{
            opacity: smoothSheenOpacity,
            background: sheenBackground,
          }}
          className="pointer-events-none absolute inset-0 rounded-xl sm:rounded-2xl z-20"
        />
      </motion.div>
    </div>
  );
}
