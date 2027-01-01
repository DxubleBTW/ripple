import { TRPCError } from "@trpc/server";
import { type Prisma } from "../../../../generated/prisma";

import { idSchema, needSchema } from "~/lib/schemas";
import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
  writeProcedure,
} from "~/server/api/trpc";
import {
  assertUnderEarnCap,
  holdCredits,
  prismaStore,
  refundCredits,
  releaseEscrow,
  transferCredits,
} from "~/server/credits";

const authorSelect = { select: { id: true, name: true } } as const;

const publicFields = {
  id: true,
  title: true,
  description: true,
  category: true,
  credits: true,
  cashValue: true,
  createdAt: true,
  neededBy: true,
  claimedById: true,
  claimedBy: authorSelect,
  createdBy: authorSelect,
} as const;

const MAX_OPEN_NEEDS = 10;
const MAX_ACTIVE_CLAIMS = 3;
const MAX_LEAD_DAYS = 365;

const conflict = (message: string) =>
  new TRPCError({ code: "CONFLICT", message });

type SettleTarget = {
  id: string;
  title: string;
  credits: number;
  escrowed: boolean;
  createdById: string;
};

async function settleNeed(
  tx: Prisma.TransactionClient,
  need: SettleTarget,
  helperId: string,
) {
  const marked = await tx.need.updateMany({
    where: { id: need.id, fulfilled: false, cancelled: false },
    data: { fulfilled: true, fulfilledById: helperId },
  });
  if (marked.count === 0) throw conflict("This need was already closed.");

  const store = prismaStore(tx);
  const helper = await tx.user.findUniqueOrThrow({
    where: { id: helperId },
    select: { isDemo: true },
  });
  if (!helper.isDemo) await assertUnderEarnCap(store, helperId, need.credits);

  if (need.escrowed) {
    await releaseEscrow(
      store,
      helperId,
      need.credits,
      `Earned: helped with ${need.title}`,
      need.id,
    );
    return;
  }

  await transferCredits(store, {
    from: need.createdById,
    to: helperId,
    amount: need.credits,
    fromReason: `Spent: ${need.title}`,
    toReason: `Earned: helped with ${need.title}`,
    refId: need.id,
    insufficientMessage: "You no longer have enough credits to confirm.",
  });
}
export const needRouter = createTRPCRouter({
  create: writeProcedure.input(needSchema).mutation(async ({ ctx, input }) => {
    const userId = ctx.session.user.id;

    if (input.neededBy) {
      const days = (input.neededBy.getTime() - Date.now()) / 86_400_000;
      if (days < -1 || days > MAX_LEAD_DAYS) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Pick a needed-by date within the next year.",
        });
      }
    }

    return ctx.db.$transaction(async (tx) => {
      const open = await tx.need.count({
        where: { createdById: userId, fulfilled: false, cancelled: false },
      });
      if (open >= MAX_OPEN_NEEDS) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `You can have ${MAX_OPEN_NEEDS} open needs at a time.`,
        });
      }

      const need = await tx.need.create({
        data: { ...input, createdById: userId, escrowed: true },
        select: { id: true },
      });

      await holdCredits(
        prismaStore(tx),
        userId,
        input.credits,
        `Held for: ${input.title}`,
        need.id,
      );

      return need;
    });
  }),

  getAll: publicProcedure.query(({ ctx }) =>
    ctx.db.need.findMany({
      where: { fulfilled: false, cancelled: false },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: publicFields,
    }),
  ),

  getMine: protectedProcedure.query(async ({ ctx }) => {
    const me = ctx.session.user.id;
    const rows = await ctx.db.need.findMany({
      where: {
        OR: [{ createdById: me }, { fulfilledById: me }, { claimedById: me }],
      },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        createdBy: authorSelect,
        fulfilledBy: authorSelect,
        claimedBy: authorSelect,
      },
    });

    return rows.map((row) => ({
      ...row,
      contact:
        row.createdById === me || row.claimedById === me ? row.contact : null,
    }));
  }),

  claim: writeProcedure.input(idSchema).mutation(async ({ ctx, input }) => {
    const helperId = ctx.session.user.id;

    return ctx.db.$transaction(async (tx) => {
      const active = await tx.need.count({
        where: { claimedById: helperId, fulfilled: false, cancelled: false },
      });
      if (active >= MAX_ACTIVE_CLAIMS) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `Finish one of your ${MAX_ACTIVE_CLAIMS} active claims first.`,
        });
      }

      const claimed = await tx.need.updateMany({
        where: {
          id: input.id,
          claimedById: null,
          fulfilled: false,
          cancelled: false,
          NOT: { createdById: helperId },
        },
        data: { claimedById: helperId, claimedAt: new Date() },
      });

      if (claimed.count === 0) {
        throw conflict("Someone already got this one, or it is your own post.");
      }

      const need = await tx.need.findUniqueOrThrow({
        where: { id: input.id },
        include: { createdBy: { select: { isDemo: true } } },
      });

      if (need.createdBy.isDemo) {
        await settleNeed(tx, need, helperId);
        return { credits: need.credits, contact: null, settled: true };
      }

      return { credits: need.credits, contact: need.contact, settled: false };
    });
  }),

  release: writeProcedure.input(idSchema).mutation(async ({ ctx, input }) => {
    const released = await ctx.db.need.updateMany({
      where: {
        id: input.id,
        claimedById: ctx.session.user.id,
        fulfilled: false,
      },
      data: { claimedById: null, claimedAt: null },
    });
    if (released.count === 0) throw conflict("That claim is no longer active.");
    return { ok: true };
  }),

  confirm: writeProcedure.input(idSchema).mutation(async ({ ctx, input }) => {
    const posterId = ctx.session.user.id;

    return ctx.db.$transaction(async (tx) => {
      const need = await tx.need.findFirst({
        where: {
          id: input.id,
          createdById: posterId,
          fulfilled: false,
          cancelled: false,
          claimedById: { not: null },
        },
      });
      if (!need?.claimedById) {
        throw conflict("There is no helper to confirm on this need.");
      }

      await settleNeed(tx, need, need.claimedById);

      return { paid: need.credits };
    });
  }),

  cancel: writeProcedure.input(idSchema).mutation(async ({ ctx, input }) => {
    const posterId = ctx.session.user.id;

    return ctx.db.$transaction(async (tx) => {
      const need = await tx.need.findFirst({
        where: {
          id: input.id,
          createdById: posterId,
          fulfilled: false,
          cancelled: false,
        },
      });
      if (!need) throw conflict("That need is already closed.");

      const closed = await tx.need.updateMany({
        where: { id: need.id, fulfilled: false, cancelled: false },
        data: { cancelled: true, claimedById: null, claimedAt: null },
      });
      if (closed.count === 0) throw conflict("That need is already closed.");

      if (need.escrowed) {
        await refundCredits(
          prismaStore(tx),
          posterId,
          need.credits,
          `Refunded: ${need.title}`,
          need.id,
        );
      }

      return { refunded: need.escrowed ? need.credits : 0 };
    });
  }),
});
