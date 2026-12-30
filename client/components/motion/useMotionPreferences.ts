"use client";

import { useEffect, useState } from "react";

/**
 * Hydration-safe hook that tracks `prefers-reduced-motion: reduce`.
 * Defaults to `false` during SSR to match initial render and updates on mount.
 */
export function useReducedMotionPref(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mql.matches);

    const onChange = (event: MediaQueryListEvent) => {
      setReduced(event.matches);
    };

    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/**
 * Hydration-safe hook that detects pointer-capable desktop devices
 * (non-touch / fine pointer) so pointer-only interactions like
 * Magnetic Button and Velocity Tilt stay disabled on touch devices.
 */
export function useFinePointer(): boolean {
  const [isFine, setIsFine] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia("(hover: hover) and (pointer: fine)");
    setIsFine(mql.matches);

    const onChange = (event: MediaQueryListEvent) => {
      setIsFine(event.matches);
    };

    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isFine;
}
