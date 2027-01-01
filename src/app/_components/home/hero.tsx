import { Campus } from "~/app/_components/home/campus";
import { Arrow, ButtonLink } from "~/app/_components/ui/button";
import { Magnetic } from "~/app/_components/ui/magnetic";
import { SplitText } from "~/app/_components/ui/split-text";

export function Hero() {
  return (
    <section className="ground-violet pt-stage md:pt-crown pb-section relative isolate overflow-hidden text-white">
      <div className="wrap relative z-10">
        <h1 className="font-display tracking-display text-[clamp(3.2rem,12.2vw,9.5rem)] leading-[0.86] font-extrabold">
          <SplitText text="Ask for help." />
          <br />
          <SplitText text="Be the help." delay={0.15} />
        </h1>

        <div className="mt-gutter gap-gutter flex flex-col md:flex-row md:items-center md:justify-between">
          <p className="max-w-lg text-lg">
            Tutoring, rides, textbooks, notes. Earn credits by helping a
            classmate and spend them when you need a hand.
          </p>
          <div className="gap-snug flex shrink-0 flex-wrap">
            <Magnetic>
              <ButtonLink href="#board" variant="light" size="lg">
                Browse the board <Arrow />
              </ButtonLink>
            </Magnetic>
            <Magnetic>
              <ButtonLink href="/needs/new" variant="dark" size="lg">
                Post a need
              </ButtonLink>
            </Magnetic>
          </div>
        </div>
      </div>
      <Campus />
    </section>
  );
}
