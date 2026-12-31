"use client";

import { useRouter } from "next/navigation";

import { PostForm } from "~/app/_components/post/post-form";
import { api } from "~/trpc/react";

export function NeedForm() {
  const router = useRouter();
  const utils = api.useUtils();

  const create = api.need.create.useMutation({
    onSuccess: async () => {
      await utils.need.getAll.invalidate();
      void utils.need.getMine.invalidate();
      router.push("/#board");
    },
  });

  return (
    <PostForm
      submitLabel="Post need"
      isPending={create.isPending || create.isSuccess}
      serverError={create.error?.message}
      onSubmit={(input) => create.mutate(input)}
    />
  );
}
