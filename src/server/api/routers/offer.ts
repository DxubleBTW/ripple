import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { postSchema } from "~/lib/schemas";
import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "~/server/api/trpc";

const authorSelect = { select: { id: true, name: true } } as const;

export const offerRouter = createTRPCRouter({
  create: protectedProcedure.input(postSchema).mutation(({ ctx, input }) =>
    ctx.db.offer.create({
      data: { ...input, createdById: ctx.session.user.id },
    }),
  ),

  getAll: publicProcedure.query(({ ctx }) =>
    ctx.db.offer.findMany({
      where: { claimed: false },
      orderBy: { createdAt: "desc" },
      include: { createdBy: authorSelect },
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
      include: { createdBy: authorSelect, claimedBy: authorSelect },
    }),
  ),

  claim: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const claimerId = ctx.session.user.id;

      const offer = await ctx.db.offer.findUnique({ where: { id: input.id } });
      if (!offer) throw new TRPCError({ code: "NOT_FOUND" });
      if (offer.createdById === claimerId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "You cannot claim your own offer.",
        });
      }

      return ctx.db.$transaction(async (tx) => {
        const marked = await tx.offer.updateMany({
          where: { id: offer.id, claimed: false },
          data: { claimed: true, claimedById: claimerId },
        });
        if (marked.count === 0) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Someone already claimed this offer.",
          });
        }

        const debited = await tx.user.updateMany({
          where: { id: claimerId, credits: { gte: offer.credits } },
          data: { credits: { decrement: offer.credits } },
        });
        if (debited.count === 0) {
          throw new TRPCError({
            code: "PRECONDITION_FAILED",
            message: `You need ${offer.credits} credits to claim this.`,
          });
        }

        await tx.user.update({
          where: { id: offer.createdById },
          data: { credits: { increment: offer.credits } },
        });

        await tx.creditTransaction.createMany({
          data: [
            {
              userId: claimerId,
              amount: -offer.credits,
              reason: `Spent: claimed ${offer.title}`,
            },
            {
              userId: offer.createdById,
              amount: offer.credits,
              reason: `Earned: ${offer.title} was claimed`,
            },
          ],
        });

        return { spent: offer.credits };
      });
    }),
});
