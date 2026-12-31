import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const creditRouter = createTRPCRouter({
  getBalance: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.user.findUniqueOrThrow({
      where: { id: ctx.session.user.id },
      select: { credits: true },
    });
    return user.credits;
  }),
});
