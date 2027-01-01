"use client";

import { AnimatePresence, motion } from "motion/react";

import { Button, type ButtonVariant } from "~/app/_components/ui/button";
import { CheckIcon } from "~/app/_components/ui/icons";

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
    <div className="min-w-0">
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.span
            key="done"
            role="status"
            initial={{ scale: 0.6, rotate: -6, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 16 }}
            className="btn bg-paper text-ink"
          >
            <CheckIcon /> {doneLabel}
          </motion.span>
        ) : (
          <motion.div
            key="button"
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <Button variant={variant} onClick={onClick} disabled={pending}>
              {pending ? "One moment" : label}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      {note && <p className="mt-3 max-w-sm">{note}</p>}
      {error && (
        <p
          role="alert"
          className="border-alarm/50 text-alarm mt-3 max-w-sm rounded-lg border px-4 py-2.5 font-semibold"
        >
          {error}
        </p>
      )}
    </div>
  );
}
