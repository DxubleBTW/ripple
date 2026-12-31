import { TRPCError } from "@trpc/server";
import { z } from "zod";

const BASE_URL = "https://plan.gradbuddy.io";
const PARTNER = "ripple";
const ONE_DAY = 86_400;

const collegeSchema = z.array(
  z.object({
    unit_id: z.string(),
    name: z.string(),
    city: z.string().nullish(),
  }),
);

const majorsSchema = z.object({
  majors: z.array(
    z.object({
      name: z.string(),
      offering: z.string().nullish(),
      pay: z.object({ amount: z.number() }).nullish(),
    }),
  ),
});

const planSchema = z.object({
  headline: z.object({
    kind: z.string(),
    monthly_payment: z.number().nullish(),
    total_borrowed: z.number().nullish(),
    repayment_months: z.number().nullish(),
  }),
  explanation: z.object({
    title: z.string(),
    lead: z.string().nullish(),
  }),
  link: z.object({ url: z.string() }),
});

async function request(path: string, init?: RequestInit) {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new TRPCError({
      code: "TIMEOUT",
      message: "GradBuddy did not respond. Try again in a moment.",
    });
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new TRPCError({
      code: response.status === 400 ? "BAD_REQUEST" : "BAD_GATEWAY",
      message: body?.error ?? `GradBuddy returned ${response.status}.`,
    });
  }

  return response.json() as Promise<unknown>;
}

export async function listColleges(state: string) {
  const data = collegeSchema.parse(
    await request(`/v1/colleges?state=${encodeURIComponent(state)}`, {
      next: { revalidate: ONE_DAY },
    }),
  );
  return data
    .map((college) => ({
      id: college.unit_id,
      name: college.name,
      city: college.city ?? null,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function listMajors(collegeId: string) {
  const data = majorsSchema.parse(
    await request(
      `/v1/colleges/${encodeURIComponent(collegeId)}/majors?view=families`,
      { next: { revalidate: ONE_DAY } },
    ),
  );
  return data.majors
    .filter((major) => major.offering !== "not_offered")
    .map((major) => ({ name: major.name, pay: major.pay?.amount ?? null }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export type PlanRequest = {
  collegeId: string;
  major: string;
  state: string;
  familyIncome: number;
};

export async function buildPlan(input: PlanRequest) {
  const raw = await request("/v1/plan", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      partner: PARTNER,
      person: {
        college: input.collegeId,
        major: input.major,
        state: input.state,
        family_income: input.familyIncome,
      },
    }),
  });
  const plan = planSchema.parse(raw);

  return {
    monthlyPayment: plan.headline.monthly_payment ?? null,
    totalBorrowed: plan.headline.total_borrowed ?? null,
    repaymentMonths: plan.headline.repayment_months ?? null,
    title: plan.explanation.title,
    lead: plan.explanation.lead ?? null,
    url: plan.link.url,
  };
}
