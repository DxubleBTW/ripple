"use client";

import { useRouter } from "next/navigation";

import { PostForm } from "~/app/_components/post-form";
import { api } from "~/trpc/react";

export function NeedForm() {
  const router = useRouter();
  const utils = api.useUtils();

  const create = api.need.create.useMutation({
    onSuccess: async () => {
      await utils.need.getAll.invalidate();
      router.push("/");
    },
  });

  return (
    <PostForm
      heading="Post a need"
      submitLabel="Post need"
      isPending={create.isPending}
      serverError={create.error?.message}
      onSubmit={(input) => create.mutate(input)}
    />
  );
}
