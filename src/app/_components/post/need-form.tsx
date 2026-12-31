"use client";

import { useRouter } from "next/navigation";

import { PostForm } from "~/app/_components/post/post-form";
import { api } from "~/trpc/react";

export function NeedForm() {
  const router = useRouter();
  const utils = api.useUtils();
  const balance = api.credit.getBalance.useQuery();

  const create = api.need.create.useMutation({
    onSuccess: async () => {
      await Promise.all([
        utils.need.getAll.invalidate(),
        utils.need.getMine.invalidate(),
        utils.credit.getBalance.invalidate(),
        utils.credit.getTransactions.invalidate(),
      ]);
      router.push("/#board");
    },
  });

  return (
    <PostForm
      submitLabel="Post need"
      withNeedFields
      maxCredits={balance.data}
      creditHint={
        balance.data === undefined
          ? undefined
          : `Held from your ${balance.data} credits`
      }
      isPending={create.isPending || create.isSuccess}
      serverError={create.error?.message}
      onSubmit={(input, extras) => create.mutate({ ...input, ...extras })}
    />
  );
}
