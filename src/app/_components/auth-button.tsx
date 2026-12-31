import { Button, ButtonLink } from "~/app/_components/ui/button";
import { signOut } from "~/server/auth";

export function AuthButton({ signedIn }: { signedIn: boolean }) {
  if (signedIn) {
    return (
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/" });
        }}
      >
        <Button variant="outline" className="px-4 py-2">
          Sign out
        </Button>
      </form>
    );
  }

  return (
    <ButtonLink href="/signin" className="px-4 py-2">
      Sign in
    </ButtonLink>
  );
}
