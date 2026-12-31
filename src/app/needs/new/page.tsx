import { redirect } from "next/navigation";

import { NeedForm } from "~/app/_components/need-form";
import { auth } from "~/server/auth";

export default async function NewNeedPage() {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin?callbackUrl=/needs/new");

  return <NeedForm />;
}
