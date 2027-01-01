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
        <Button variant="outline" size="sm">
          Sign out
        </Button>
      </form>
    );
  }

  return (
    <ButtonLink href="/signin" size="sm">
      Sign in
    </ButtonLink>
  );
}
