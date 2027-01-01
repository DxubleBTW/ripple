import { redirect } from "next/navigation";

import { PostScreen } from "~/app/_components/post/post-screen";
import { auth } from "~/server/auth";

export const metadata = {
  title: "Ask for help. Ripple",
};

export default async function NewNeedPage() {
  const session = await auth();
  if (!session?.user) redirect("/signin?callbackUrl=/needs/new");

  return <PostScreen kind="need" name={session.user.name ?? "You"} />;
}
