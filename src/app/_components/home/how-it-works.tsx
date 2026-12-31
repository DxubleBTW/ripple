import { Reveal } from "~/app/_components/ui/reveal";
import { SpotlightCard } from "~/app/_components/ui/spotlight-card";

const STEPS = [
  {
    n: "01",
    title: "Post",
    body: "Need a tutor, a ride, a used textbook? Name your price in credits and put it on the board.",
  },
  {
    n: "02",
    title: "Help",
    body: 'Spot a need you can cover. Hit "I got you" and the credits move straight to you.',
  },
  {
    n: "03",
    title: "Earn",
    body: "Every favor builds your balance. Spend it later, or let GradBuddy show you when a gap makes it matter.",
  },
];

export function HowItWorks() {
  return (
    <section className="wrap py-20 md:py-28">
      <Reveal>
        <h2 className="font-display max-w-2xl text-5xl leading-[0.95] font-extrabold tracking-tighter md:text-7xl">
          A tiny economy that{" "}
          <span className="text-purple-600">runs on kindness.</span>
        </h2>
      </Reveal>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <Reveal key={step.n} delay={index * 0.12}>
            <SpotlightCard className="h-full p-7">
              <p className="font-display text-outline text-7xl font-extrabold text-purple-300">
                {step.n}
              </p>
              <h3 className="font-display mt-4 text-3xl font-bold">
                {step.title}
              </h3>
              <p className="mt-2 text-purple-950/65">{step.body}</p>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
