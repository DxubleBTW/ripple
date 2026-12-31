import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const creditRouter = createTRPCRouter({
  getBalance: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.user.findUniqueOrThrow({
      where: { id: ctx.session.user.id },
      select: { credits: true },
    });
    return user.credits;
  }),

  getTransactions: protectedProcedure.query(({ ctx }) =>
    ctx.db.creditTransaction.findMany({
      where: { userId: ctx.session.user.id },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ),
});
