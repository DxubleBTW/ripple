import { Board } from "~/app/_components/feed/board";
import { GapBanner } from "~/app/_components/feed/gap-banner";
import { Hero } from "~/app/_components/home/hero";
import { HowItWorks } from "~/app/_components/home/how-it-works";
import { Marquee } from "~/app/_components/home/marquee";
import { auth } from "~/server/auth";

export default async function Home() {
  const session = await auth();
  const currentUserId = session?.user?.id ?? null;

  return (
    <main id="main">
      <Hero />
      <GapBanner currentUserId={currentUserId} />
      <Board currentUserId={currentUserId} />
      <Marquee />
      <HowItWorks />
    </main>
  );
}
