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
  variant?: ButtonVariant;
  onClick: () => void;
};

export function ActionButton({
  label,
  doneLabel,
  pending,
  done,
  error,
  variant = "dark",
  onClick,
}: ActionButtonProps) {
  return (
    <div className="min-w-0">
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.p
            key="done"
            role="status"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
            className="bg-coin text-ink gap-tight px-gutter flex min-h-11 items-center justify-center rounded-full font-bold"
          >
            <CheckIcon /> {doneLabel}
          </motion.p>
        ) : (
          <motion.div
            key="button"
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Button
              type="button"
              variant={variant}
              onClick={onClick}
              disabled={pending}
              className="w-full"
            >
              {pending ? "Working" : label}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      {error && (
        <p role="alert" className="text-debt mt-tight text-sm font-semibold">
          {error}
        </p>
      )}
    </div>
  );
}
