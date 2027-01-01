import { type Category } from "~/lib/categories";

export const TONE = {
  crimson: "#d6334b",
  deep: "#8f1f31",
  wine: "#5b1422",
  ink: "#0d0f14",
  slate: "#2a2430",
  paper: "#ede9e0",
  amber: "#e9b766",
  white: "#fffdf8",
} as const;

export const HAIR = [
  "short",
  "bun",
  "long",
  "afro",
  "curls",
  "cap",
  "beanie",
  "scarf",
] as const;
export const BODY = ["tee", "dress", "hoodie", "stripe"] as const;
export type Prop =
  | "pack"
  | "book"
  | "cup"
  | "phones"
  | "board"
  | "case"
  | "parcel"
  | "papers"
  | "none";

/** How one classmate looks, in 3D and in the small portraits. */
export type Look = {
  skin: string;
  hair: (typeof HAIR)[number];
  hairColor: string;
  cloth: string;
  top: string;
  legs: string;
  body: (typeof BODY)[number];
  prop: Prop;
};

const SKINS = ["#f0cdb6", "#d9a083", "#a86a50", "#744034", "#4b2826"];
const HAIRS = [TONE.ink, TONE.ink, "#3a1a1c", "#6d2a24", "#d8b690"];
const TOPS = [
  TONE.crimson,
  TONE.ink,
  TONE.amber,
  TONE.deep,
  TONE.white,
  TONE.slate,
  TONE.crimson,
];
const LEGS = [TONE.ink, TONE.slate, TONE.wine, TONE.ink];
const CLOTHS = [TONE.ink, TONE.white, TONE.deep, TONE.crimson, TONE.amber];
const PROPS: Prop[] = ["pack", "book", "cup", "phones", "board", "none"];

/** A seeded random source, so a crowd looks the same on every visit. */
export const seeded = (seed: number) => {
  let state = seed % 2147483647 || 1;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
};

const pick = <T>(list: readonly T[], roll: number) =>
  list[Math.floor(roll * list.length) % list.length]!;

export function randomLook(random: () => number): Look {
  const top = pick(TOPS, random());
  const legs = pick(LEGS, random());
  const cloth = pick(CLOTHS, random());
  return {
    skin: pick(SKINS, random()),
    hair: pick(HAIR, random()),
    hairColor: pick(HAIRS, random()),
    cloth: cloth === top ? TONE.paper : cloth,
    top,
    legs: legs === top ? TONE.wine : legs,
    body: pick(BODY, random()),
    prop: pick(PROPS, random()),
  };
}

/** The demo classmates always look like themselves. */
const KNOWN: Record<string, Partial<Look>> = {
  "Maya Chen": {
    skin: "#e5b899",
    hair: "bun",
    hairColor: TONE.ink,
    cloth: TONE.ink,
    top: TONE.crimson,
    legs: TONE.ink,
    body: "hoodie",
  },
  "Priya Natarajan": {
    skin: "#a86a50",
    hair: "long",
    hairColor: TONE.ink,
    cloth: TONE.deep,
    top: TONE.amber,
    legs: TONE.ink,
    body: "hoodie",
  },
  "Lena Brooks": {
    skin: "#f0cdb6",
    hair: "bun",
    hairColor: "#d8b690",
    cloth: TONE.crimson,
    top: TONE.ink,
    legs: TONE.deep,
    body: "dress",
  },
  "Jordan Reyes": {
    skin: "#744034",
    hair: "afro",
    hairColor: TONE.ink,
    cloth: TONE.ink,
    top: TONE.white,
    legs: TONE.slate,
    body: "stripe",
  },
  "Sam Okafor": {
    skin: "#4b2826",
    hair: "cap",
    cloth: TONE.white,
    top: TONE.deep,
    legs: TONE.ink,
    body: "tee",
  },
  "Noor Haddad": {
    skin: "#d9a083",
    hair: "scarf",
    cloth: TONE.crimson,
    top: TONE.white,
    legs: TONE.wine,
    body: "dress",
  },
  "Theo Lindqvist": {
    skin: "#f0cdb6",
    hair: "curls",
    hairColor: "#6d2a24",
    cloth: TONE.deep,
    top: TONE.slate,
    legs: TONE.wine,
    body: "tee",
  },
};

/** The same name always gives the same look. */
export function lookOf(name: string | null | undefined): Look {
  const text = name?.trim() ?? "";
  let hash = 7;
  for (const letter of text) hash = (hash * 31 + letter.charCodeAt(0)) >>> 0;
  return { ...randomLook(seeded(hash % 2147483646)), ...KNOWN[text] };
}

/** What someone carries for each kind of help. */
export const PROP_FOR: Record<Category, Prop> = {
  tutoring: "pack",
  ride: "case",
  textbook: "book",
  notes: "papers",
  other: "parcel",
};
