import { redirect } from "next/navigation";

import { ProfileView } from "~/app/_components/profile/profile-view";
import { auth } from "~/server/auth";

export const metadata = { title: "You. Ripple" };

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/signin?callbackUrl=/profile");

  return (
    <main id="main" className="bg-yolk min-h-svh pt-28 pb-32 md:pt-36">
      <ProfileView
        userId={session.user.id}
        name={session.user.name ?? "Student"}
      />
    </main>
  );
}
