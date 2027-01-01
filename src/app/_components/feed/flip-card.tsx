"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { FlipIcon } from "~/app/_components/ui/icons";

type FlipCardProps = {
  title: string;
  front: React.ReactNode;
  back: React.ReactNode;
};

export function FlipCard({ title, front, back }: FlipCardProps) {
  const [flipped, setFlipped] = useState(false);
  const moveFocus = useRef(false);
  const frontButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);

  const flip = () => {
    moveFocus.current = true;
    setFlipped((current) => !current);
  };

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    const target = flipped ? backButton.current : frontButton.current;
    target?.focus({ preventScroll: true });
  }, [flipped]);

  const flipFromCard = (event: React.MouseEvent) => {
    if ((event.target as Element).closest("button, a")) return;
    flip();
  };

  return (
    <div
      onClick={flipFromCard}
      className="ease-spring size-full transition-transform duration-200 [perspective:1200px] hover:-translate-y-1 active:scale-[0.985]"
    >
      <motion.div
        className="relative size-full [transform-style:preserve-3d]"
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 190, damping: 22 }}
      >
        <div inert={flipped} className="face absolute inset-0">
          {front}
          <button
            ref={frontButton}
            type="button"
            onClick={flip}
            aria-label={`Show details for ${title}`}
            className="absolute inset-0 rounded-[1.75rem]"
          />
        </div>
        <div
          inert={!flipped}
          className="face absolute inset-0 [transform:rotateY(180deg)]"
        >
          {back}
          <button
            ref={backButton}
            type="button"
            onClick={flip}
            aria-label={`Back to the front of ${title}`}
            className="text-ink surface-base hover:bg-veil ease-spring absolute top-3 right-3 flex size-11 items-center justify-center rounded-full transition-transform duration-[120ms] active:scale-90"
          >
            <FlipIcon />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
