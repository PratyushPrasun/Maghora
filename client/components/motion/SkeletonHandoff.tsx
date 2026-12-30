"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { useReducedMotionPref } from "./useMotionPreferences";

interface SkeletonHandoffProps {
  isLoading: boolean;
  skeleton: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * Smoothly crossfades between dimension-matched skeletons and real content
 * (or error/empty states) without layout jumps.
 */
export function SkeletonHandoff({
  isLoading,
  skeleton,
  children,
  className,
}: SkeletonHandoffProps) {
  const prefersReduced = useReducedMotionPref();

  return (
    <AnimatePresence mode="wait" initial={false}>
      {isLoading ? (
        <motion.div
          key="skeleton"
          initial={{ opacity: 0.7 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.05 : 0.16, ease: "easeOut" }}
          className={className}
        >
          {skeleton}
        </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0.06 : 0.24, ease: "easeOut" }}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Dimension-matched skeleton for Maghora ProductCard. */
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col justify-between rounded-xl sm:rounded-2xl border border-[#E8D7BE] bg-[#FCFAF7] w-full p-2.5 sm:p-3.5">
      <div>
        <Skeleton className="aspect-square w-full rounded-lg sm:rounded-xl bg-[#EFE5D5] mb-2 sm:mb-2.5" />
        <Skeleton className="h-4 sm:h-[18px] w-3/4 rounded bg-[#EEDEC4]/80" />
        <Skeleton className="h-3 w-1/2 rounded bg-[#EEDEC4]/60 mt-1.5" />
      </div>
      <div className="mt-2.5 pt-2 border-t border-[#33251F]/10 flex items-center justify-between gap-1.5">
        <Skeleton className="h-5 w-16 rounded bg-[#EEDEC4]/80" />
        <Skeleton className="h-7 sm:h-8 w-16 sm:w-20 rounded-lg bg-[#EEDEC4]/80" />
      </div>
    </div>
  );
}
