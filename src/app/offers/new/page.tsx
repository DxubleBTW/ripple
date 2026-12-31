import { redirect } from "next/navigation";

import { OfferForm } from "~/app/_components/post/offer-form";
import { PostShell } from "~/app/_components/post/post-shell";
import { auth } from "~/server/auth";

export default async function NewOfferPage() {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin?callbackUrl=/offers/new");

  return (
    <PostShell
      eyebrow="New offer"
      heading="What can you give?"
      lines="Tutoring hours, a spare seat, last semester's notes. Others pay your price in credits."
    >
      <OfferForm />
    </PostShell>
  );
}
