import { redirect } from "next/navigation";

import { ProfileView } from "~/app/_components/profile/profile-view";
import { AuthButton } from "~/app/_components/auth-button";
import { auth } from "~/server/auth";

export const metadata = { title: "You. Ripple" };

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/signin?callbackUrl=/profile");

  return (
    <main id="main">
      <ProfileView
        userId={session.user.id}
        name={session.user.name ?? "Student"}
      />
      <div className="wrap pb-20 md:hidden">
        <AuthButton signedIn />
      </div>
    </main>
  );
}
