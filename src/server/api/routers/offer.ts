import { postSchema } from "~/lib/schemas";
import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "~/server/api/trpc";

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
      include: { createdBy: { select: { id: true, name: true } } },
    }),
  ),
});
