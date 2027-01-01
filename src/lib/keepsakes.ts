import { type Category } from "~/lib/categories";
import { firstName } from "~/lib/marks";

type Who = { id: string; name: string | null } | null;
type Row = {
  id: string;
  title: string;
  category: string;
  credits: number;
  createdAt: Date;
  cancelled: boolean;
  createdBy: Who;
  claimedBy?: Who;
};
type NeedRow = Row & { fulfilled: boolean; fulfilledBy?: Who };
type OfferRow = Row & { claimed: boolean };

export type Shape =
  "books" | "suitcase" | "laptop" | "plant" | "couch" | "fridge" | "parcel";

/** Something a favor left in your room. */
export type Keepsake = {
  key: string;
  shape: Shape;
  category: string;
  title: string;
  /** What happened, such as "Sam helped you". */
  line: string;
  /** Above zero when you earned credits. */
  credits: number;
};

const SHAPE_FOR: Record<Exclude<Category, "other">, Shape> = {
  textbook: "books",
  ride: "suitcase",
  tutoring: "laptop",
  notes: "plant",
};
const ODD: Shape[] = ["couch", "fridge", "plant"];

/** Finished favors, newest first. Help you gave comes back as a parcel. */
export function keepsakesOf(
  needs: NeedRow[],
  offers: OfferRow[],
  userId: string,
): Keepsake[] {
  const rows = [
    ...needs
      .filter((need) => need.fulfilled && !need.cancelled)
      .map((need) => ({
        ...need,
        kind: "need",
        asker: need.createdBy,
        helper: need.fulfilledBy ?? need.claimedBy ?? null,
      })),
    ...offers
      .filter((offer) => offer.claimed && !offer.cancelled)
      .map((offer) => ({
        ...offer,
        kind: "offer",
        asker: offer.claimedBy ?? null,
        helper: offer.createdBy,
      })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  let odd = 0;
  return rows.map((row) => {
    const gave = row.helper?.id === userId;
    const other = firstName((gave ? row.asker : row.helper)?.name);
    const known = SHAPE_FOR[row.category as keyof typeof SHAPE_FOR];
    const shape = gave ? "parcel" : (known ?? ODD[odd++ % ODD.length]!);
    return {
      key: `${row.kind}-${row.id}`,
      shape,
      category: row.category,
      title: row.title,
      line: gave ? `You helped ${other}` : `${other} helped you`,
      credits: gave ? row.credits : -row.credits,
    };
  });
}
