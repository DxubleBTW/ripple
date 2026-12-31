import { redirect } from "next/navigation";

import { OfferForm } from "~/app/_components/offer-form";
import { auth } from "~/server/auth";

export default async function NewOfferPage() {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin?callbackUrl=/offers/new");

  return <OfferForm />;
}
