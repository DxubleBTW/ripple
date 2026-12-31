import { TRPCError } from "@trpc/server";
import { z } from "zod";

import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "~/server/api/trpc";
import { buildPlan, listColleges, listMajors } from "~/server/gradbuddy";

export const aidInputSchema = z.object({
  disbursementDate: z.date(),
  billAmount: z.number().int().min(0).max(1_000_000),
  weeklyLiving: z.number().int().min(0).max(100_000),
  savings: z.number().int().min(0).max(1_000_000),
  collegeId: z.string().min(1),
  collegeName: z.string().min(1),
  major: z.string().min(1),
  state: z.string().length(2),
  familyIncome: z.number().int().min(0).max(10_000_000),
});

export const aidRouter = createTRPCRouter({
  colleges: publicProcedure
    .input(z.object({ state: z.string().length(2) }))
    .query(({ input }) => listColleges(input.state.toUpperCase())),

  majors: publicProcedure
    .input(z.object({ collegeId: z.string().min(1) }))
    .query(({ input }) => listMajors(input.collegeId)),

  get: protectedProcedure.query(({ ctx }) =>
    ctx.db.aidPlan.findUnique({ where: { userId: ctx.session.user.id } }),
  ),

  save: protectedProcedure
    .input(aidInputSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const plan = await buildPlan({
        collegeId: input.collegeId,
        major: input.major,
        state: input.state.toUpperCase(),
        familyIncome: input.familyIncome,
      }).catch((error: unknown) => {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "BAD_GATEWAY",
          message: "GradBuddy sent a response we could not read.",
        });
      });

      const data = {
        ...input,
        state: input.state.toUpperCase(),
        monthlyPayment: plan.monthlyPayment,
        totalBorrowed: plan.totalBorrowed,
        repaymentMonths: plan.repaymentMonths,
        planTitle: plan.title,
        planLead: plan.lead,
        planUrl: plan.url,
      };

      return ctx.db.aidPlan.upsert({
        where: { userId },
        create: { ...data, userId },
        update: data,
      });
    }),
});
