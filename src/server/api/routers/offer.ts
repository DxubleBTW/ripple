import { TRPCError } from "@trpc/server";

import { idSchema, postSchema } from "~/lib/schemas";
import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
  writeProcedure,
} from "~/server/api/trpc";
import {
  assertUnderEarnCap,
  prismaStore,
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
  createdBy: authorSelect,
} as const;

const MAX_OPEN_OFFERS = 10;

const conflict = (message: string) =>
  new TRPCError({ code: "CONFLICT", message });

export const offerRouter = createTRPCRouter({
  create: writeProcedure.input(postSchema).mutation(async ({ ctx, input }) => {
    const userId = ctx.session.user.id;
    const open = await ctx.db.offer.count({
      where: { createdById: userId, claimed: false, cancelled: false },
    });
    if (open >= MAX_OPEN_OFFERS) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: `You can have ${MAX_OPEN_OFFERS} open offers at a time.`,
      });
    }
    return ctx.db.offer.create({
      data: { ...input, createdById: userId },
      select: { id: true },
    });
  }),

  getAll: publicProcedure.query(({ ctx }) =>
    ctx.db.offer.findMany({
      where: { claimed: false, cancelled: false },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: publicFields,
    }),
  ),

  getMine: protectedProcedure.query(({ ctx }) =>
    ctx.db.offer.findMany({
      where: {
        OR: [
          { createdById: ctx.session.user.id },
          { claimedById: ctx.session.user.id },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { createdBy: authorSelect, claimedBy: authorSelect },
    }),
  ),

  claim: writeProcedure.input(idSchema).mutation(async ({ ctx, input }) => {
    const claimerId = ctx.session.user.id;

    return ctx.db.$transaction(async (tx) => {
      const marked = await tx.offer.updateMany({
        where: {
          id: input.id,
          claimed: false,
          cancelled: false,
          NOT: { createdById: claimerId },
        },
        data: { claimed: true, claimedById: claimerId },
      });
      if (marked.count === 0) {
        throw conflict(
          "Someone already claimed this, or it is your own offer.",
        );
      }

      const offer = await tx.offer.findUniqueOrThrow({
        where: { id: input.id },
      });

      const store = prismaStore(tx);
      await assertUnderEarnCap(store, offer.createdById, offer.credits);
      await transferCredits(store, {
        from: claimerId,
        to: offer.createdById,
        amount: offer.credits,
        fromReason: `Spent: claimed ${offer.title}`,
        toReason: `Earned: ${offer.title} was claimed`,
        refId: offer.id,
        insufficientMessage: `You need ${offer.credits} credits to claim this.`,
      });

      return { spent: offer.credits };
    });
  }),

  cancel: writeProcedure.input(idSchema).mutation(async ({ ctx, input }) => {
    const closed = await ctx.db.offer.updateMany({
      where: {
        id: input.id,
        createdById: ctx.session.user.id,
        claimed: false,
        cancelled: false,
      },
      data: { cancelled: true },
    });
    if (closed.count === 0) throw conflict("That offer is already closed.");
    return { ok: true };
  }),
});
