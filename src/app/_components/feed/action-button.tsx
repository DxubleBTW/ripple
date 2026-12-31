"use client";

import { AnimatePresence, motion } from "motion/react";

import { Button } from "~/app/_components/ui/button";
import { CheckIcon } from "~/app/_components/ui/icons";
import { type ButtonVariant } from "~/app/_components/ui/button";

type ActionButtonProps = {
  label: string;
  doneLabel: string;
  pending: boolean;
  done: boolean;
  error?: string;
  note?: string;
  variant?: ButtonVariant;
  onClick: () => void;
};

export function ActionButton({
  label,
  doneLabel,
  pending,
  done,
  error,
  note,
  variant,
  onClick,
}: ActionButtonProps) {
  return (
    <div className="flex min-w-0 flex-col items-end">
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.span
            key="done"
            role="status"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
            className="inline-flex items-center gap-2 rounded-full bg-purple-700 px-5 py-3 text-sm font-bold text-white"
          >
            <CheckIcon /> {doneLabel}
          </motion.span>
        ) : (
          <motion.div
            key="button"
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Button variant={variant} onClick={onClick} disabled={pending}>
              {pending ? "Working" : label}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      {note && (
        <p className="mt-2 max-w-52 text-right text-xs text-purple-950/75">
          {note}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="mt-2 max-w-52 text-right text-xs font-medium text-fuchsia-800"
        >
          {error}
        </p>
      )}
    </div>
  );
}
