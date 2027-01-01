import { type Category } from "~/lib/categories";

const MOTIFS: Record<Category, React.ReactNode> = {
  tutoring: (
    <path d="M118 22c-22-14-34 6-34 34v62c0 30-14 46-36 32M12 90h26M25 77v26M140 74l34 34M174 74l-34 34" />
  ),
  ride: (
    <path d="M-10 150C40 150 40 96 90 96s50-54 120-54M14 137l14-8M46 113l12-10M82 97h16M126 88l12-11M156 57l16-8" />
  ),
  textbook: (
    <path d="M22 132h132v20H22zM34 108h128v24H34zM16 86h124v22H16zM44 60h112v26H44zM54 60v26M34 86v22M52 108v24" />
  ),
  notes: (
    <path d="M10 40h170M10 72h170M10 104h170M10 136h170M20 62c10-18 18-2 14 8s14-26 22-10-2 12 10 8 16-22 26-6 10 8 22 4M20 126c14-20 22 0 18 6s18-24 26-6 14 2 24-2" />
  ),
  other: (
    <>
      <circle cx="96" cy="86" r="14" />
      <circle cx="96" cy="86" r="36" />
      <circle cx="96" cy="86" r="58" />
      <circle cx="96" cy="86" r="80" />
    </>
  ),
};

export function CardMotif({ category }: { category: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 190 170"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute top-14 right-5 h-[25%] text-white/25"
    >
      {MOTIFS[category as Category] ?? MOTIFS.other}
    </svg>
  );
}
