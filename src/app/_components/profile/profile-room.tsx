"use client";

import { useMemo, useState } from "react";

import type { RoomProps } from "~/app/_components/scene/room-world";
import { WorldView } from "~/app/_components/scene/world-view";
import { ButtonLink } from "~/app/_components/ui/button";
import { Icon } from "~/app/_components/ui/icons";
import { cn } from "~/lib/cn";
import type { Keepsake } from "~/lib/keepsakes";
import { lookOf } from "~/lib/looks";

const loadRoom = () =>
  import("~/app/_components/scene/room-world").then((m) => m.createRoom);

/** What favor left this here. */
function Plate({ thing, onClose }: { thing: Keepsake; onClose: () => void }) {
  return (
    <article className="ticket">
      <div className="ticket-body">
        <p className="text-deep flex min-h-10 items-center gap-2.5 pr-12 font-bold">
          <Icon category={thing.category} />
          {thing.line}
        </p>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="square absolute top-3 right-3.5"
        >
          <Icon name="close" />
        </button>
        <h2 className="display mt-2 text-[1.35rem] leading-[1.04] md:text-[1.9rem]">
          {thing.title}
        </h2>
      </div>
      <div className="ticket-stub">
        <b>
          {thing.credits > 0 ? "+" : "−"}
          {Math.abs(thing.credits)}
        </b>
        <span>{Math.abs(thing.credits) === 1 ? "credit" : "credits"}</span>
      </div>
    </article>
  );
}

type ProfileRoomProps = {
  name: string;
  balance: number | undefined;
  things: Keepsake[];
};

export function ProfileRoom({ name, balance, things }: ProfileRoomProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const [dark, setDark] = useState(false);
  const look = useMemo(
    () => ({ ...lookOf(name), prop: "none" as const }),
    [name],
  );
  const scene = useMemo<RoomProps>(
    () => ({ look, balance, things, dark, onPick: setPicked }),
    [look, balance, things, dark],
  );
  const thing = things.find((other) => other.key === picked);

  return (
    <section
      data-stage
      className={cn(
        "relative h-svh min-h-[34rem] overflow-clip",
        dark ? "bg-ink text-white [--wash:var(--color-ink)]" : "bg-sand",
      )}
    >
      <WorldView load={loadRoom} scene={scene} />
      <div className="over over-wash">
        <div data-head className="over-head">
          <h1 className="display head-xl">
            {things.length > 0
              ? "Your room, full of favors"
              : "Your room, waiting for favors"}
          </h1>
          <p className="lead">
            {things.length > 0
              ? "Tap one to see who helped."
              : "Get help, and something lands here."}
          </p>
        </div>
        <div data-foot className="over-foot space-y-3">
          {thing && <Plate thing={thing} onClose={() => setPicked(null)} />}
          <div className="pick-row">
            <ButtonLink href="/needs/new" icon="plus">
              Ask for help
            </ButtonLink>
            <button
              type="button"
              aria-pressed={dark}
              onClick={() => setDark(!dark)}
              className="pick"
            >
              <Icon name="moon" />
              Lights out
            </button>
          </div>
        </div>
        <ul className="sr-only" aria-label="Things in your room">
          {things.map((other) => (
            <li key={other.key}>
              <button
                type="button"
                className="pointer-events-auto"
                onClick={() => setPicked(other.key)}
              >
                {other.line}: {other.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
