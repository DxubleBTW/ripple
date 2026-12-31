import { Button } from "~/app/_components/ui/button";
import { signIn, signOut } from "~/server/auth";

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
    <form
      action={async () => {
        "use server";
        await signIn("google", { redirectTo: "/" });
      }}
    >
      <Button className="px-4 py-2">Sign in</Button>
    </form>
  );
}
