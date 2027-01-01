"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { PostCard } from "~/app/_components/feed/post-card";
import { PostLink } from "~/app/_components/feed/post-row";
import { useFeed } from "~/app/_components/feed/use-feed";
import type {
  CampusProps,
  PlaceId,
} from "~/app/_components/scene/campus-scene";
import { Campus } from "~/app/_components/scene/scenes";
import { ButtonLink } from "~/app/_components/ui/button";
import { CloseIcon, MinusIcon, PlusIcon } from "~/app/_components/ui/icons";
import { cn } from "~/lib/cn";
import { itemKey, sortItems, type FeedItem } from "~/lib/feed";
import { toMark } from "~/lib/marks";

const PLACES: { id: PlaceId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "library", label: "Library" },
  { id: "dorms", label: "Dorms" },
  { id: "lot", label: "Parking lot" },
  { id: "cafe", label: "Café" },
];

const STEPS: { place: PlaceId; title: string; body: string }[] = [
  {
    place: "lot",
    title: "Give someone a ride",
    body: "You get their credits.",
  },
  {
    place: "library",
    title: "Get help from someone else",
    body: "Spend them on anyone. Nobody has to pay you back.",
  },
  {
    place: "cafe",
    title: "They pass it on",
    body: "One favor keeps the whole campus moving.",
  },
];

const FACTS = [
  ["You can’t buy credits", "Everyone starts with 5."],
  ["You can’t cash them out", "They only turn into help."],
  ["Nobody takes a cut", "Give 5, they get 5."],
] as const;

const round =
  "border-ink hover:bg-blush flex size-11 items-center justify-center rounded-full border-2 bg-white transition-transform duration-200 ease-(--ease-spring) hover:scale-105 active:scale-90";

function BoardPeek({ items }: { items: FeedItem[] }) {
  if (items.length === 0) return null;
  return (
    <section className="wrap py-20 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="display head-lg">Waiting on a yes</h2>
        <ButtonLink href="/board" variant="quiet">
          See everyone
        </ButtonLink>
      </div>
      <ul className="mt-8 grid gap-3 lg:grid-cols-2">
        {items.slice(0, 4).map((item) => (
          <li key={itemKey(item)}>
            <PostLink item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Landing({ userId }: { userId: string | null }) {
  const story = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [place, setPlace] = useState<CampusProps["place"]>({ id: "all" });
  const [zoom, setZoom] = useState<CampusProps["zoom"]>(null);
  const [active, setActive] = useState<string | null>(null);
  const feed = useFeed();
  const items = useMemo(() => sortItems(feed.items, "urgent"), [feed.items]);
  const marks = useMemo(() => items.map(toMark), [items]);

  useEffect(() => {
    let last = 0;
    const read = () => {
      const node = story.current;
      if (!node) return;
      const room = node.offsetHeight - window.innerHeight;
      const along = -node.getBoundingClientRect().top / Math.max(1, room);
      const next = Math.round(Math.min(1, Math.max(0, along)) * STEPS.length);
      if (next === last) return;
      last = next;
      setStep(next);
      setActive(null);
      setPlace({ id: STEPS[next - 1]?.place ?? "all" });
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);

  const scene = useMemo<CampusProps>(
    () => ({ marks, active, place, zoom, onPick: setActive }),
    [marks, active, place, zoom],
  );
  const open = items.find((item) => itemKey(item) === active);
  const atRest = step === 0 && !open;
  const fade = "transition-opacity duration-500 ease-(--ease-glide)";

  return (
    <main id="main">
      <section ref={story} className="relative h-[380svh]">
        <div className="sticky top-0 h-svh min-h-[36rem] overflow-clip">
          <div
            className={cn(
              "wrap absolute inset-x-0 top-20 text-center md:top-24",
              fade,
              (!atRest || place.id !== "all") && "opacity-0",
            )}
          >
            <h1 className="display text-crimson text-[clamp(3.1rem,7.6vw,8.25rem)] leading-[0.88]">
              One favor keeps going
            </h1>
          </div>

          <Campus scene={scene} />

          <div
            inert={!atRest}
            className={cn(
              "wrap pointer-events-none absolute inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] flex flex-col gap-3 md:bottom-8 md:flex-row md:items-end md:justify-between",
              fade,
              !atRest && "opacity-0",
            )}
          >
            <div
              className={cn(
                "pointer-events-auto rounded-[1.75rem] bg-white p-4 shadow-(--shadow-panel) md:max-w-sm md:p-6",
                place.id !== "all" && "max-md:hidden",
              )}
            >
              <p className="text-base leading-snug font-semibold md:text-xl">
                Help a classmate, earn credits, get help back. Free, and credits
                aren&rsquo;t money.
              </p>
              <ButtonLink
                href={userId ? "/board" : "/signin"}
                className="mt-3 w-full md:mt-4"
              >
                {userId ? "See who needs you" : "Try it as Maya"}
              </ButtonLink>
            </div>
            <div className="pointer-events-auto order-first flex max-w-full items-center gap-1.5 max-md:-mx-1 max-md:[scrollbar-width:none] max-md:overflow-x-auto max-md:px-1 md:order-none">
              {PLACES.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={place.id === id}
                  onClick={() => setPlace({ id })}
                  className={cn(
                    "min-h-11 shrink-0 rounded-full px-4 font-bold whitespace-nowrap transition-[background-color,transform] duration-200 active:scale-95",
                    place.id === id
                      ? "bg-crimson text-white"
                      : "hover:bg-blush bg-white",
                  )}
                >
                  {label}
                </button>
              ))}
              <span className="ml-2 hidden gap-1.5 md:flex">
                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => setZoom({ by: 0.72 })}
                  className={round}
                >
                  <PlusIcon />
                </button>
                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => setZoom({ by: 1.4 })}
                  className={round}
                >
                  <MinusIcon />
                </button>
              </span>
            </div>
          </div>

          {open && step === 0 && (
            <div className="wrap pointer-events-none absolute inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] flex justify-end md:inset-y-0 md:bottom-0 md:items-center">
              <PostCard
                key={active}
                item={open}
                currentUserId={userId}
                onDone={() => window.setTimeout(() => setActive(null), 2400)}
                className="rise pointer-events-auto max-h-[52svh] w-full overflow-y-auto md:max-w-md"
                corner={
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={() => setActive(null)}
                    className="hover:bg-deep -mt-2 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-full transition-transform active:scale-90"
                  >
                    <CloseIcon />
                  </button>
                }
              />
            </div>
          )}

          {STEPS.map((item, index) => {
            const shown = step === index + 1;
            return (
              <div
                key={item.title}
                inert={!shown}
                className={cn(
                  "wrap pointer-events-none absolute inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:bottom-10",
                  fade,
                  !shown && "opacity-0",
                )}
              >
                <div className="red rounded-[2rem] p-6 md:max-w-xl md:p-9">
                  <h2 className="display head-xl">{item.title}</h2>
                  <p className="mt-3 text-lg leading-snug font-semibold md:text-2xl">
                    {item.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="red py-20 md:py-28">
        <div className="wrap">
          <h2 className="display text-[clamp(3rem,10vw,9rem)] leading-[0.88]">
            Credits aren&rsquo;t money
          </h2>
          <dl className="mt-10 grid gap-7 md:mt-16 md:grid-cols-3 md:gap-12">
            {FACTS.map(([title, body]) => (
              <div key={title}>
                <dt className="display head-md">{title}</dt>
                <dd className="mt-1.5 text-lg">{body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <BoardPeek items={items} />
    </main>
  );
}
