"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { PostLink } from "~/app/_components/feed/post-row";
import { useFeed } from "~/app/_components/feed/use-feed";
import type { CrowdProps } from "~/app/_components/scene/crowd-scene";
import { Crowd } from "~/app/_components/scene/scenes";
import { Button, ButtonLink } from "~/app/_components/ui/button";
import { cn } from "~/lib/cn";
import { itemKey, sortItems } from "~/lib/feed";

const STEPS = [
  {
    title: "You help Priya move",
    body: "She put 5 credits on it. They’re held until the boxes are upstairs, so you know they’re waiting for you.",
  },
  {
    title: "Her credits are yours",
    body: "Priya says it’s done and the 5 credits move to you. No cash changes hands.",
  },
  {
    title: "Spend them on anyone",
    body: "Sam has a car and you have a flight. Sam never owed you anything, and that’s the point.",
  },
];

function BoardPeek() {
  const feed = useFeed();
  const items = sortItems(feed.items, "urgent").slice(0, 4);
  if (items.length === 0) return null;

  return (
    <section className="wrap py-20 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="display head-lg max-w-xl">
          These classmates are waiting on a yes
        </h2>
        <ButtonLink href="/board" variant="quiet">
          See the whole board
        </ButtonLink>
      </div>
      <ul className="divide-line mt-8 divide-y">
        {items.map((item) => (
          <li key={itemKey(item)} className="py-1">
            <PostLink item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

const FACTS = [
  ["You can’t buy credits", "You start with 5. Helping is how you get more."],
  ["You can’t cash them out", "They only turn into help from a classmate."],
  ["Nobody takes a cut", "Give 5 credits and your helper gets 5 credits."],
] as const;

export function Landing({ signedIn }: { signedIn: boolean }) {
  const story = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [pass, setPass] = useState(0);
  const [people, setPeople] = useState(0);

  useEffect(() => {
    const read = () => {
      const node = story.current;
      if (!node) return;
      const room = node.offsetHeight - window.innerHeight;
      const along = -node.getBoundingClientRect().top / Math.max(1, room);
      setStep(Math.round(Math.min(1, Math.max(0, along)) * STEPS.length));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);

  const scene = useMemo<CrowdProps>(
    () => ({ mode: "home", step, pass, onCount: setPeople }),
    [step, pass],
  );

  const block = (shown: boolean) =>
    cn(
      "pointer-events-none absolute inset-x-[clamp(1.125rem,4vw,3.5rem)] top-20 transition-[opacity,transform] duration-500 ease-(--ease-glide) md:top-1/2 md:max-w-[min(30rem,40vw)] md:-translate-y-[46%]",
      !shown && "opacity-0",
    );

  return (
    <main id="main">
      <section ref={story} className="relative h-[420svh]">
        <div className="sticky top-0 h-svh min-h-[35rem] overflow-clip">
          <Crowd scene={scene} />
          <div className="from-ink pointer-events-none absolute inset-0 bg-linear-to-b from-38% to-transparent to-60% md:bg-linear-to-r md:from-30% md:to-62%" />
          <div className="relative mx-auto h-full max-w-[90rem]">
            <div className={block(step === 0)} inert={step !== 0}>
              <h1 className="display head-xl">One favor keeps going</h1>
              <p className="text-dim mt-3 max-w-[38ch] md:mt-5 md:text-lg">
                Help a classmate and you earn credits. Spend them on help from
                anyone else on campus. It&rsquo;s free, and no money changes
                hands.
              </p>
              <div className="pointer-events-auto mt-4 flex flex-wrap gap-2.5 md:mt-7">
                <ButtonLink href={signedIn ? "/board" : "/signin"}>
                  {signedIn ? "Open the board" : "Try it as Maya"}
                </ButtonLink>
                <Button
                  variant="quiet"
                  onClick={() => setPass((value) => value + 1)}
                >
                  Pass a favor on
                </Button>
              </div>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-3 md:mt-7">
                {people === 0 ? (
                  <span className="text-3xl md:text-5xl">
                    <span className="text-base">Tap anyone to start</span>
                  </span>
                ) : (
                  <>
                    <span className="display text-3xl tabular-nums md:text-5xl">
                      {people === 1 ? "1 person" : `${people} people`}
                    </span>
                    <span>helped from one favor</span>
                  </>
                )}
              </p>
            </div>
            {STEPS.map((item, index) => (
              <div key={item.title} className={block(step === index + 1)}>
                <h2 className="display head-xl">{item.title}</h2>
                <p className="text-dim mt-3 max-w-[38ch] text-lg md:mt-5">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-line border-t py-20 md:py-28">
        <div className="wrap">
          <h2 className="display head-lg max-w-2xl">
            Credits aren&rsquo;t money, on purpose
          </h2>
          <dl className="mt-10 grid gap-8 md:grid-cols-3 md:gap-12">
            {FACTS.map(([title, body]) => (
              <div key={title}>
                <dt className="display head-md">{title}</dt>
                <dd className="text-dim mt-2 max-w-[34ch]">{body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="border-line border-t">
        <BoardPeek />
      </div>
    </main>
  );
}
