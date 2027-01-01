"use client";

import { useState } from "react";

import { Button } from "~/app/_components/ui/button";
import { aidOfficeNote } from "~/lib/ripple";

type AidNoteProps = { amount: number; collegeName?: string };

export function AidNote({ amount, collegeName }: AidNoteProps) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const note = aidOfficeNote(amount, collegeName);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(note);
      setState("copied");
      window.setTimeout(() => setState("idle"), 2400);
    } catch {
      setState("failed");
    }
  };

  return (
    <div className="bg-foam rounded-[2rem_1.8rem_2.2rem_1.9rem] p-6 shadow-(--shadow-float) md:-rotate-1 md:p-9">
      <p className="leading-relaxed whitespace-pre-line select-text md:text-lg">
        {note}
      </p>
      <Button onClick={copy} className="mt-6">
        {state === "copied" ? "Copied" : "Copy this note"}
      </Button>
      <p role="status" className="mt-2 text-sm">
        {state === "failed"
          ? "Your browser blocked copying. Select the text above instead."
          : ""}
      </p>
    </div>
  );
}

export function ReturnRule() {
  return (
    <p className="max-w-lg">
      Federal loans can be lowered before they pay out. Money returned within
      120 days of disbursement generally carries no interest or fees. Your
      school may set an earlier deadline, so check with its aid office or{" "}
      <a
        className="link"
        href="https://studentaid.gov"
        target="_blank"
        rel="noreferrer noopener"
      >
        studentaid.gov
      </a>
      .
    </p>
  );
}
