import { Landing } from "~/app/_components/home/landing";
import { auth } from "~/server/auth";

export default async function Home() {
  const session = await auth();

  return <Landing signedIn={!!session?.user} />;
}
