import { signIn, signOut } from "~/server/auth";

const buttonClass =
  "rounded-full px-4 py-1.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400";

export function AuthButton({ signedIn }: { signedIn: boolean }) {
  if (signedIn) {
    return (
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/" });
        }}
      >
        <button className={`${buttonClass} text-purple-700 hover:bg-purple-50`}>
          Sign out
        </button>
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
      <button
        className={`${buttonClass} bg-purple-600 text-white hover:bg-purple-700`}
      >
        Sign in with Google
      </button>
    </form>
  );
}
