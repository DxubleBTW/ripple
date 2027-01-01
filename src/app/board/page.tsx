import { Board } from "~/app/_components/feed/board";
import { auth } from "~/server/auth";

export const metadata = { title: "The board. Ripple" };

export default async function BoardPage() {
  const session = await auth();

  return (
    <main id="main">
      <Board currentUserId={session?.user?.id ?? null} />
    </main>
  );
}
