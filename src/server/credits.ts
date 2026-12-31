import { TRPCError } from "@trpc/server";

export const DAILY_EARN_CAP = 150;

export type LedgerEntry = {
  userId: string;
  amount: number;
  reason: string;
  refId?: string;
};

export interface CreditStore {
  debit(userId: string, amount: number): Promise<boolean>;
  credit(userId: string, amount: number): Promise<void>;
  record(entries: LedgerEntry[]): Promise<void>;
  earnedSince(userId: string, since: Date): Promise<number>;
}

type TxLike = {
  user: {
    updateMany(args: {
      where: { id: string; credits: { gte: number } };
      data: { credits: { decrement: number } };
    }): Promise<{ count: number }>;
    update(args: {
      where: { id: string };
      data: { credits: { increment: number } };
    }): Promise<unknown>;
  };
  creditTransaction: {
    createMany(args: { data: LedgerEntry[] }): Promise<unknown>;
    aggregate(args: {
      where: {
        userId: string;
        amount: { gt: number };
        createdAt: { gte: Date };
      };
      _sum: { amount: true };
    }): Promise<{ _sum: { amount: number | null } }>;
  };
};

export function prismaStore(tx: TxLike): CreditStore {
  return {
    async debit(userId, amount) {
      const result = await tx.user.updateMany({
        where: { id: userId, credits: { gte: amount } },
        data: { credits: { decrement: amount } },
      });
      return result.count === 1;
    },
    async credit(userId, amount) {
      await tx.user.update({
        where: { id: userId },
        data: { credits: { increment: amount } },
      });
    },
    async record(entries) {
      await tx.creditTransaction.createMany({ data: entries });
    },
    async earnedSince(userId, since) {
      const result = await tx.creditTransaction.aggregate({
        where: { userId, amount: { gt: 0 }, createdAt: { gte: since } },
        _sum: { amount: true },
      });
      return result._sum.amount ?? 0;
    },
  };
}

const insufficient = (message: string) =>
  new TRPCError({ code: "PRECONDITION_FAILED", message });

export async function holdCredits(
  store: CreditStore,
  userId: string,
  amount: number,
  reason: string,
  refId?: string,
) {
  const ok = await store.debit(userId, amount);
  if (!ok) throw insufficient(`You need ${amount} credits to post this.`);
  await store.record([{ userId, amount: -amount, reason, refId }]);
}

export async function refundCredits(
  store: CreditStore,
  userId: string,
  amount: number,
  reason: string,
  refId?: string,
) {
  await store.credit(userId, amount);
  await store.record([{ userId, amount, reason, refId }]);
}

export async function assertUnderEarnCap(
  store: CreditStore,
  userId: string,
  amount: number,
  now = new Date(),
) {
  const since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const earned = await store.earnedSince(userId, since);
  if (earned + amount > DAILY_EARN_CAP) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "That is the daily earning limit. Try again tomorrow.",
    });
  }
}

export type Transfer = {
  from: string;
  to: string;
  amount: number;
  fromReason: string;
  toReason: string;
  refId?: string;
  insufficientMessage: string;
};

export async function transferCredits(store: CreditStore, t: Transfer) {
  if (t.from === t.to) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Credits cannot move to the same account.",
    });
  }

  const payFirst = t.from < t.to;

  if (payFirst) {
    const ok = await store.debit(t.from, t.amount);
    if (!ok) throw insufficient(t.insufficientMessage);
    await store.credit(t.to, t.amount);
  } else {
    await store.credit(t.to, t.amount);
    const ok = await store.debit(t.from, t.amount);
    if (!ok) throw insufficient(t.insufficientMessage);
  }

  await store.record([
    {
      userId: t.from,
      amount: -t.amount,
      reason: t.fromReason,
      refId: t.refId,
    },
    { userId: t.to, amount: t.amount, reason: t.toReason, refId: t.refId },
  ]);
}

export async function releaseEscrow(
  store: CreditStore,
  helperId: string,
  amount: number,
  reason: string,
  refId?: string,
) {
  await store.credit(helperId, amount);
  await store.record([{ userId: helperId, amount, reason, refId }]);
}
