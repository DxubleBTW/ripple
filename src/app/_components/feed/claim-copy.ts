import { creditCount, type FeedItem } from "~/lib/feed";

type ClaimState = { done: boolean; settled: boolean; contact: string | null };

export function claimCopy(item: FeedItem, claim: ClaimState) {
  const first = item.ownerName?.split(" ")[0] ?? "The poster";
  const price = creditCount(item.credits);

  if (!claim.done) {
    return item.kind === "offer"
      ? {
          heading: `Claim this for ${price}?`,
          body: `${first} is paid right away.`,
        }
      : {
          heading: `Help ${first} with this?`,
          body: `Nobody else can take it while you are on it. ${first} confirms when it is done and you get ${price}.`,
        };
  }
  if (item.kind === "offer") {
    return { heading: "It is yours.", body: `${price} went to ${first}.` };
  }
  if (claim.settled) {
    return {
      heading: `You earned ${price}.`,
      body: `${first} is a demo student, so they confirmed right away.`,
    };
  }
  return {
    heading: "You are on it.",
    body: claim.contact
      ? `Reach ${first} here: ${claim.contact}`
      : `${first} did not leave contact details. They confirm once you have helped.`,
  };
}
