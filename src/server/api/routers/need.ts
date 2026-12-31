import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { postSchema } from "~/lib/schemas";
import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "~/server/api/trpc";

const authorSelect = { select: { id: true, name: true } } as const;

export const needRouter = createTRPCRouter({
  create: protectedProcedure
    .input(postSchema)
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.db.user.findUniqueOrThrow({
        where: { id: ctx.session.user.id },
        select: { credits: true },
      });

      if (user.credits < input.credits) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `You have ${user.credits} credits but this need costs ${input.credits}.`,
        });
      }

      return ctx.db.need.create({
        data: { ...input, createdById: ctx.session.user.id },
      });
    }),

  getAll: publicProcedure.query(({ ctx }) =>
    ctx.db.need.findMany({
      where: { fulfilled: false },
      orderBy: { createdAt: "desc" },
      include: { createdBy: authorSelect },
    }),
  ),

  getMine: protectedProcedure.query(({ ctx }) =>
    ctx.db.need.findMany({
      where: {
        OR: [
          { createdById: ctx.session.user.id },
          { fulfilledById: ctx.session.user.id },
        ],
      },
      orderBy: { createdAt: "desc" },
      include: { createdBy: authorSelect, fulfilledBy: authorSelect },
    }),
  ),

  fulfill: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const helperId = ctx.session.user.id;

      const need = await ctx.db.need.findUnique({ where: { id: input.id } });
      if (!need) throw new TRPCError({ code: "NOT_FOUND" });
      if (need.createdById === helperId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "You cannot fulfill your own need.",
        });
      }

      return ctx.db.$transaction(async (tx) => {
        const marked = await tx.need.updateMany({
          where: { id: need.id, fulfilled: false },
          data: { fulfilled: true, fulfilledById: helperId },
        });
        if (marked.count === 0) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Someone already got this one.",
          });
        }

        const debited = await tx.user.updateMany({
          where: { id: need.createdById, credits: { gte: need.credits } },
          data: { credits: { decrement: need.credits } },
        });
        if (debited.count === 0) {
          throw new TRPCError({
            code: "PRECONDITION_FAILED",
            message: "The poster no longer has enough credits for this need.",
          });
        }

        await tx.user.update({
          where: { id: helperId },
          data: { credits: { increment: need.credits } },
        });

        await tx.creditTransaction.createMany({
          data: [
            {
              userId: need.createdById,
              amount: -need.credits,
              reason: `Spent: ${need.title}`,
            },
            {
              userId: helperId,
              amount: need.credits,
              reason: `Earned: helped with ${need.title}`,
            },
          ],
        });

        return { earned: need.credits };
      });
    }),
});
