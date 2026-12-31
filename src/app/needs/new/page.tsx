import { redirect } from "next/navigation";

import { NeedForm } from "~/app/_components/post/need-form";
import { PostShell } from "~/app/_components/post/post-shell";
import { auth } from "~/server/auth";

export default async function NewNeedPage() {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin?callbackUrl=/needs/new");

  return (
    <PostShell
      eyebrow="New need"
      heading="What do you need?"
      lines={
        "Set a credit price. Whoever says \u201CI got you\u201D earns it from your balance."
      }
    >
      <NeedForm />
    </PostShell>
  );
}
