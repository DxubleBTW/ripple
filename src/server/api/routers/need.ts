import { TRPCError } from "@trpc/server";

import { postSchema } from "~/lib/schemas";
import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "~/server/api/trpc";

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
      include: { createdBy: { select: { id: true, name: true } } },
    }),
  ),
});
