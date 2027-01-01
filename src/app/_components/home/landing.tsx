"use client";

import { useCallback, useMemo, useState } from "react";

import { PostLink } from "~/app/_components/feed/post-row";
import { Ticket } from "~/app/_components/feed/ticket";
import { useFeed } from "~/app/_components/feed/use-feed";
import { ThumbStick } from "~/app/_components/home/thumb-stick";
import type { Stick, WalkProps } from "~/app/_components/scene/walk-world";
import { WorldView } from "~/app/_components/scene/world-view";
import { ButtonLink } from "~/app/_components/ui/button";
import { itemKey, sortItems, type FeedItem } from "~/lib/feed";
import { lookOf } from "~/lib/looks";
import { firstName, toMark } from "~/lib/marks";

const loadWalk = () =>
  import("~/app/_components/scene/walk-world").then((m) => m.createWalk);

const FACTS = [
  ["You can’t buy them", "Everyone starts with 5."],
  ["You can’t cash them out", "They only turn into help."],
  ["Nobody takes a cut", "Give 5, they get 5."],
] as const;

type LandingProps = { userId: string | null; name: string };

function headline(helped: FeedItem[], waiting: number) {
  const last = helped.at(-1);
  if (!last) return "Someone here needs you";
  if (waiting === 0) return "That’s everyone!";
  return helped.length === 1
    ? `${firstName(last.ownerName)} is coming along`
    : `${helped.length} favors and counting`;
}

export function Landing({ userId, name }: LandingProps) {
  const feed = useFeed();
  const [open, setOpen] = useState<FeedItem | null>(null);
  const [helped, setHelped] = useState<FeedItem[]>([]);
  const [flat, setFlat] = useState(false);
  // The thumb stick and the 3D scene share this object.
  const [stick] = useState<Stick>({ x: 0, y: 0 });

  const waiting = useMemo(
    () =>
      sortItems(feed.items, "urgent").filter(
        (item) =>
          item.kind === "need" &&
          item.ownerId !== userId &&
          !item.claimedById &&
          !helped.some((done) => itemKey(done) === itemKey(item)),
      ),
    [feed.items, helped, userId],
  );

  const near = useCallback(
    (key: string | null) =>
      setOpen((now) =>
        key === null
          ? null
          : (waiting.find((item) => itemKey(item) === key) ?? now),
      ),
    [waiting],
  );

  const me = useMemo(
    () => ({ ...lookOf(name), prop: "pack" as const }),
    [name],
  );
  const scene = useMemo<WalkProps>(
    () => ({
      me,
      marks: waiting.map(toMark),
      helped: helped.map(itemKey),
      open: open && itemKey(open),
      stick,
      onNear: near,
    }),
    [me, waiting, helped, open, stick, near],
  );

  const done = (item: FeedItem) => {
    window.setTimeout(() => {
      setHelped((list) => [...list, item]);
      setOpen((now) => (now === item ? null : now));
    }, 1500);
  };

  return (
    <main id="main">
      <section
        data-stage
        className="relative h-svh min-h-[34rem] overflow-clip bg-[#f2c69a] [--wash:var(--color-paper)]"
      >
        {flat ? (
          <ul className="wrap absolute inset-x-0 top-80 grid gap-3">
            {waiting.slice(0, 3).map((item) => (
              <li key={itemKey(item)}>
                <PostLink item={item} />
              </li>
            ))}
          </ul>
        ) : (
          <WorldView
            load={loadWalk}
            scene={scene}
            onFail={() => setFlat(true)}
          />
        )}
        <div className="over over-wash">
          <div data-head hidden={!!open} className="over-head">
            <h1 className="display head-xl">
              {headline(helped, waiting.length)}
            </h1>
            <p className="lead flex max-w-none items-center gap-3">
              {/* No scene, so nothing to walk around. */}
              <span aria-hidden hidden={flat} className="keys">
                <kbd>↑</kbd>
                <kbd>←</kbd>
                <kbd>↓</kbd>
                <kbd>→</kbd>
              </span>
              <span>
                {helped.length > 0
                  ? "One favor keeps going."
                  : flat
                    ? "Help them, and they help someone else."
                    : "Walk up and help. They help someone else."}
              </span>
            </p>
          </div>
          <div data-foot className="over-foot">
            {open ? (
              <Ticket
                key={itemKey(open)}
                item={open}
                currentUserId={userId}
                onDone={done}
                onClose={() => setOpen(null)}
              />
            ) : (
              <ButtonLink
                href={userId ? "/board" : "/signin"}
                variant="ink"
                sub={userId ? undefined : "Free, no card"}
              >
                {userId ? "See the board" : "Try it as Maya"}
              </ButtonLink>
            )}
          </div>
          <ThumbStick value={stick} hidden={!!open || flat} />
          <p aria-live="polite" className="sr-only">
            {open
              ? `${firstName(open.ownerName)}: ${open.title}`
              : helped.length > 0
                ? `You helped ${firstName(helped.at(-1)?.ownerName)}`
                : ""}
          </p>
        </div>
      </section>

      <section className="bg-crimson py-20 text-white md:py-28">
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
          <ButtonLink href="/board" variant="ink" className="mt-10 md:mt-14">
            See who needs help
          </ButtonLink>
        </div>
      </section>
    </main>
  );
}
