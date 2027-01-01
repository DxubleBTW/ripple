import { redirect } from "next/navigation";

import { PostScreen } from "~/app/_components/post/post-screen";
import { auth } from "~/server/auth";

export const metadata = {
  title: "Offer help. Ripple",
};

export default async function NewOfferPage() {
  const session = await auth();
  if (!session?.user) redirect("/signin?callbackUrl=/offers/new");

  return <PostScreen kind="offer" name={session.user.name ?? "You"} />;
}
