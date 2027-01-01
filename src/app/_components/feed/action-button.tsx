"use client";

import { AnimatePresence, motion } from "motion/react";

import { Button, type ButtonVariant } from "~/app/_components/ui/button";
import { Icon, type IconName } from "~/app/_components/ui/icons";

type ActionButtonProps = {
  label: string;
  doneLabel: string;
  pending: boolean;
  done: boolean;
  error?: string;
  note?: string;
  variant?: ButtonVariant;
  icon?: IconName;
  sub?: string;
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
  icon,
  sub,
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
            className="bg-ink font-display inline-flex min-h-[3.5rem] items-center gap-2.5 rounded-[4px] px-5 text-lg font-bold text-white"
          >
            <Icon name="check" /> {doneLabel}
          </motion.span>
        ) : (
          <motion.div
            key="button"
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <Button
              variant={variant}
              icon={icon}
              sub={sub}
              onClick={onClick}
              disabled={pending}
            >
              {pending ? "One moment" : label}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      {note && <p className="mt-3 max-w-sm">{note}</p>}
      {error && (
        <p
          role="alert"
          className="bg-deep mt-3 max-w-sm rounded-[4px] px-4 py-2.5 font-semibold text-white"
        >
          {error}
        </p>
      )}
    </div>
  );
}
