"use client";

import { useRouter } from "next/navigation";

import { PostForm } from "~/app/_components/post/post-form";
import { api } from "~/trpc/react";

export function OfferForm() {
  const router = useRouter();
  const utils = api.useUtils();

  const create = api.offer.create.useMutation({
    onSuccess: async () => {
      await utils.offer.getAll.invalidate();
      void utils.offer.getMine.invalidate();
      router.push("/#board");
    },
  });

  return (
    <PostForm
      submitLabel="Post offer"
      isPending={create.isPending || create.isSuccess}
      serverError={create.error?.message}
      onSubmit={(input) => create.mutate(input)}
    />
  );
}
