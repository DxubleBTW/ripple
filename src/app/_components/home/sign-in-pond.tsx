"use client";

import { Pond } from "~/app/_components/pond/pond";

export function SignInPond({ children }: { children: React.ReactNode }) {
  return (
    <Pond className="flex min-h-[max(100svh,44rem)] flex-col justify-between gap-10 px-[clamp(1.25rem,4vw,3.5rem)] pt-24 pb-10 lg:flex-row lg:items-end lg:pb-14">
      <h1 className="display text-[21vw] leading-[0.92] lg:self-start lg:text-[clamp(6rem,13vw,13rem)]">
        <span data-clear="text">Wade</span> <br />
        <span data-clear="text">in</span>
      </h1>
      <div
        data-clear="box"
        data-clear-pad="22"
        className="w-full max-w-md lg:mr-[4vw]"
      >
        {children}
      </div>
    </Pond>
  );
}
