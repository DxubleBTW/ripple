"use client";

import { useRouter } from "next/navigation";

import { PostForm } from "~/app/_components/post-form";
import { api } from "~/trpc/react";

export function OfferForm() {
  const router = useRouter();
  const utils = api.useUtils();

  const create = api.offer.create.useMutation({
    onSuccess: async () => {
      await utils.offer.getAll.invalidate();
      router.push("/");
    },
  });

  return (
    <PostForm
      heading="Post an offer"
      submitLabel="Post offer"
      isPending={create.isPending}
      serverError={create.error?.message}
      onSubmit={(input) => create.mutate(input)}
    />
  );
}
