import { redirect } from "next/navigation";

import { NeedForm } from "~/app/_components/post/need-form";
import { PostShell } from "~/app/_components/post/post-shell";
import { auth } from "~/server/auth";

export default async function NewNeedPage() {
  const session = await auth();
  if (!session?.user) redirect("/signin?callbackUrl=/needs/new");

  return (
    <PostShell
      heading="What do you need?"
      lines="Your credits are held until someone helps and you confirm. Cancel any time for a full refund."
    >
      <NeedForm />
    </PostShell>
  );
}
