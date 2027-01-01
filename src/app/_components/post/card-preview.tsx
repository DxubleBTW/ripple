import { CardFront } from "~/app/_components/feed/card-front";
import { DATE_ONLY } from "~/lib/aid-form";
import { type Category } from "~/lib/categories";

type CardPreviewProps = {
  kind: "need" | "offer";
  title: string;
  category: Category;
  credits: number;
  neededBy: string;
};

const EPOCH = new Date(0);

export function CardPreview({
  kind,
  title,
  category,
  credits,
  neededBy,
}: CardPreviewProps) {
  return (
    <figure>
      <figcaption className="mb-snug text-base font-semibold">
        Your card on the board
      </figcaption>
      <div className="h-80">
        <CardFront
          preview
          item={{
            id: "preview",
            kind,
            title: title.trim() || "Your title goes here",
            description: "",
            category,
            credits,
            createdAt: EPOCH,
            neededBy: DATE_ONLY.test(neededBy)
              ? new Date(`${neededBy}T00:00:00Z`)
              : null,
            ownerId: "preview",
            ownerName: null,
            claimedById: null,
            claimedByName: null,
          }}
        />
      </div>
    </figure>
  );
}
