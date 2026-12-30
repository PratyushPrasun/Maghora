"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useReducedMotionPref } from "./useMotionPreferences";

export type ActionButtonState = "idle" | "loading" | "success" | "error";

interface ActionProgressButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  state: ActionButtonState;
  idleContent: React.ReactNode;
  loadingContent?: React.ReactNode;
  successContent?: React.ReactNode;
  errorContent?: React.ReactNode;
  className?: string;
}

/**
 * Animated state-machine button: Idle → Loading → Success or Error.
 * Drive `state` directly from the real API promise lifecycle so success
 * never renders before the server confirms. Prevents duplicate submissions
 * while `state === "loading"`.
 */
export function ActionProgressButton({
  state,
  idleContent,
  loadingContent = (
    <>
      <Loader2 className="h-4 w-4 animate-spin shrink-0" />
      <span>Processing...</span>
    </>
  ),
  successContent = (
    <>
      <Check className="h-4 w-4 stroke-[2.5] shrink-0" />
      <span>Done</span>
    </>
  ),
  errorContent = (
    <>
      <AlertCircle className="h-4 w-4 shrink-0" />
      <span>Try Again</span>
    </>
  ),
  disabled,
  className,
  ...props
}: ActionProgressButtonProps) {
  const prefersReduced = useReducedMotionPref();
  const isLocked = state === "loading" || disabled;

  const content =
    state === "loading"
      ? loadingContent
      : state === "success"
      ? successContent
      : state === "error"
      ? errorContent
      : idleContent;

  return (
    <button
      disabled={isLocked}
      aria-busy={state === "loading"}
      data-state={state}
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#702C32]/50 focus-visible:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed select-none cursor-pointer",
        className
      )}
      {...props}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={state}
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: prefersReduced ? 0.06 : 0.16, ease: "easeOut" }}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap"
        >
          {content}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
