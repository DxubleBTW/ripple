import { z } from "zod";

import { US_STATES } from "~/lib/us-states";
import {
  createTRPCRouter,
  lookupProcedure,
  planProcedure,
  previewProcedure,
  protectedProcedure,
} from "~/server/api/trpc";
import {
  apiStatus,
  buildPlan,
  listColleges,
  listMajors,
  suggestBudget,
} from "~/server/gradbuddy";

const STATE_CODES = US_STATES.map(([code]) => code) as [string, ...string[]];

const stateSchema = z
  .string()
  .length(2)
  .transform((value) => value.toUpperCase())
  .pipe(z.enum(STATE_CODES));

const collegeId = z.string().trim().min(1).max(12).regex(/^\d+$/);
const majorName = z.string().trim().min(1).max(160);

const planInputSchema = z.object({
  collegeId,
  major: majorName,
  state: stateSchema,
  familyIncome: z.number().int().min(0).max(10_000_000),
});

const MAX_AHEAD_DAYS = 800;

export const aidInputSchema = z
  .object({
    disbursementDate: z.date(),
    billAmount: z.number().int().min(0).max(1_000_000),
    weeklyLiving: z.number().int().min(0).max(100_000),
    savings: z.number().int().min(0).max(1_000_000),
    collegeId,
    collegeName: z.string().trim().min(1).max(160),
    major: majorName,
    state: stateSchema,
    familyIncome: z.number().int().min(0).max(10_000_000),
  })
  .superRefine((value, ctx) => {
    const days = (value.disbursementDate.getTime() - Date.now()) / 86_400_000;
    if (days < -1 || days > MAX_AHEAD_DAYS) {
      ctx.addIssue({
        code: "custom",
        path: ["disbursementDate"],
        message: "Pick a date between today and about two years out.",
      });
    }
  });

export const aidRouter = createTRPCRouter({
  colleges: lookupProcedure
    .input(z.object({ state: stateSchema }))
    .query(({ input }) => listColleges(input.state)),

  majors: lookupProcedure
    .input(z.object({ collegeId }))
    .query(({ input }) => listMajors(input.collegeId)),

  status: lookupProcedure.query(() => apiStatus()),

  get: protectedProcedure.query(({ ctx }) =>
    ctx.db.aidPlan.findUnique({ where: { userId: ctx.session.user.id } }),
  ),

  // Cash the student did not spend because a classmate covered it.
  kept: protectedProcedure.query(async ({ ctx }) => {
    const me = ctx.session.user.id;
    const select = { id: true, title: true, cashValue: true } as const;
    const [needs, offers] = await Promise.all([
      ctx.db.need.findMany({
        where: { createdById: me, fulfilled: true, cashValue: { gt: 0 } },
        orderBy: { updatedAt: "desc" },
        select,
      }),
      ctx.db.offer.findMany({
        where: { claimedById: me, claimed: true, cashValue: { gt: 0 } },
        orderBy: { updatedAt: "desc" },
        select,
      }),
    ]);
    const favors = [...needs, ...offers].map((row) => ({
      id: row.id,
      title: row.title,
      cash: row.cashValue ?? 0,
    }));
    return { favors, total: favors.reduce((sum, f) => sum + f.cash, 0) };
  }),

  // Open to visitors, so anyone can try their own school before signing in.
  preview: previewProcedure
    .input(planInputSchema)
    .mutation(async ({ input }) => {
      const plan = await buildPlan(input);
      return {
        monthlyPayment: plan.monthlyPayment,
        totalBorrowed: plan.totalBorrowed,
        repaymentMonths: plan.repaymentMonths,
        kind: plan.kind,
        url: plan.url,
      };
    }),

  estimate: planProcedure.input(planInputSchema).mutation(async ({ input }) => {
    const plan = await buildPlan(input);
    return { ...suggestBudget(plan), startingSalary: plan.startingSalary };
  }),

  compare: planProcedure
    .input(planInputSchema.extend({ otherMajor: majorName }))
    .mutation(async ({ input }) => {
      const { otherMajor, ...base } = input;
      const [current, other] = await Promise.all([
        buildPlan(base),
        buildPlan({ ...base, major: otherMajor }),
      ]);
      const pick = (plan: typeof current, major: string) => ({
        major,
        kind: plan.kind,
        monthlyPayment: plan.monthlyPayment,
        totalBorrowed: plan.totalBorrowed,
        repaymentMonths: plan.repaymentMonths,
        startingSalary: plan.startingSalary,
        incomeSharePct: plan.incomeSharePct,
        url: plan.url,
      });
      return {
        current: pick(current, base.major),
        other: pick(other, otherMajor),
      };
    }),

  save: planProcedure.input(aidInputSchema).mutation(async ({ ctx, input }) => {
    const userId = ctx.session.user.id;

    const plan = await buildPlan({
      collegeId: input.collegeId,
      major: input.major,
      state: input.state,
      familyIncome: input.familyIncome,
    });

    const data = {
      ...input,
      monthlyPayment: plan.monthlyPayment,
      totalBorrowed: plan.totalBorrowed,
      repaymentMonths: plan.repaymentMonths,
      planTitle: plan.title,
      planLead: plan.lead,
      planUrl: plan.url,
      planKind: plan.kind,
      incomeSharePct: plan.incomeSharePct,
      firstYearLoans: plan.firstYearLoans,
      startingSalary: plan.startingSalary
        ? Math.round(plan.startingSalary)
        : null,
      planDetails: JSON.stringify(plan.details.slice(0, 4)),
    };

    return ctx.db.aidPlan.upsert({
      where: { userId },
      create: { ...data, userId },
      update: data,
    });
  }),
});
