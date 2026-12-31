import { redirect } from "next/navigation";

import { ProfileView } from "~/app/_components/profile/profile-view";
import { auth } from "~/server/auth";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/signin?callbackUrl=/profile");

  return (
    <main id="main">
      <ProfileView
        userId={session.user.id}
        name={session.user.name ?? "Student"}
      />
    </main>
  );
}
