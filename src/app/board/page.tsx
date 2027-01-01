import { Board } from "~/app/_components/feed/board";
import { auth } from "~/server/auth";

export const metadata = { title: "The board. Ripple" };

type BoardPageProps = {
  searchParams: Promise<{ post?: string | string[] }>;
};

export default async function BoardPage({ searchParams }: BoardPageProps) {
  const { post } = await searchParams;
  const session = await auth();

  return (
    <main id="main">
      <Board
        currentUserId={session?.user?.id ?? null}
        start={typeof post === "string" ? post : null}
      />
    </main>
  );
}
