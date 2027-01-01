import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { readFigures } from "~/lib/plan-figures";

const BASE_URL = "https://plan.gradbuddy.io";
const PARTNER = "ripple";
const USER_AGENT =
  "ripple-cosmohacks/1.0 (+https://github.com/DxubleBTW/ripple)";
const ONE_DAY = 86_400;
const TRUSTED_SUFFIX = ".gradbuddy.io";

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

const healthSchema = z.object({
  ok: z.boolean(),
  version: z.string().nullish(),
});

const planSchema = z.object({
  person: z
    .object({
      tuition: z.number().nullish(),
      room_and_board: z.number().nullish(),
      other_expenses: z.number().nullish(),
      starting_income: z.number().nullish(),
      scholarships: z.array(z.object({ amount: z.number() })).nullish(),
    })
    .nullish(),
  headline: z.object({
    kind: z.string(),
    monthly_payment: z.number().nullish(),
    total_borrowed: z.number().nullish(),
    repayment_months: z.number().nullish(),
    income_share_pct: z.number().nullish(),
    borrowed: z
      .object({
        borrowed: z.number().nullish(),
        borrowed_by_year: z.array(z.number()).nullish(),
      })
      .nullish(),
    breakdown: z
      .object({ borrowed_by_year: z.array(z.number()).nullish() })
      .nullish(),
  }),
  result: z.object({ total_cost: z.number().nullish() }).nullish(),
  explanation: z.object({
    kind: z.string().nullish(),
    title: z.string(),
    lead: z.string().nullish(),
    details: z.array(z.string()).nullish(),
    gap: z
      .object({ kind: z.string().nullish(), need: z.number().nullish() })
      .nullish(),
  }),
  link: z.object({ url: z.string() }),
});

const fail = (
  code: "TIMEOUT" | "BAD_GATEWAY" | "BAD_REQUEST",
  message: string,
) => new TRPCError({ code, message });

async function request(path: string, init?: RequestInit) {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: { "user-agent": USER_AGENT, ...init?.headers },
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw fail("TIMEOUT", "GradBuddy did not respond. Try again in a moment.");
  }

  if (response.status === 429 || response.status === 503) {
    throw fail(
      "BAD_GATEWAY",
      "GradBuddy is busy right now. Wait a few seconds and try again.",
    );
  }

  if (response.status === 400) {
    const body = (await response.json().catch(() => null)) as {
      error?: unknown;
    } | null;
    const text = typeof body?.error === "string" ? body.error : "";
    throw fail(
      "BAD_REQUEST",
      text ? text.slice(0, 200) : "GradBuddy could not use those details.",
    );
  }

  if (!response.ok) {
    throw fail("BAD_GATEWAY", "GradBuddy could not build that plan.");
  }

  return response.json() as Promise<unknown>;
}

function parse<T>(schema: z.ZodType<T>, raw: unknown) {
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw fail("BAD_GATEWAY", "GradBuddy sent a response we could not read.");
  }
  return result.data;
}

export async function listColleges(state: string) {
  const data = parse(
    collegeSchema,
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
  const data = parse(
    majorsSchema,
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

export async function apiStatus() {
  try {
    const data = parse(healthSchema, await request("/health"));
    return { online: data.ok, version: data.version ?? null };
  } catch {
    return { online: false, version: null };
  }
}

export type PlanRequest = {
  collegeId: string;
  major: string;
  state: string;
  familyIncome: number;
};

export function safePlanUrl(raw: string) {
  try {
    const url = new URL(raw);
    const trusted =
      url.hostname === "gradbuddy.io" || url.hostname.endsWith(TRUSTED_SUFFIX);
    if (url.protocol !== "https:" || !trusted) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

async function fetchPlan(input: PlanRequest) {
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
  const plan = parse(planSchema, raw);
  const person = plan.person;
  const tuition = person?.tuition ?? 0;
  const housing = person?.room_and_board ?? 0;
  const other = person?.other_expenses ?? 0;
  const aid = sum((person?.scholarships ?? []).map((s) => s.amount));

  return {
    kind: plan.headline.kind,
    ...readFigures(plan.headline, plan.explanation.gap),
    incomeSharePct: plan.headline.income_share_pct ?? null,
    firstYearLoans:
      (plan.headline.breakdown ?? plan.headline.borrowed)
        ?.borrowed_by_year?.[0] ?? null,
    totalCost: plan.result?.total_cost ?? null,
    startingSalary: person?.starting_income ?? null,
    annualTuition: Math.round(tuition),
    annualHousing: Math.round(housing),
    annualOther: Math.round(other),
    annualAid: Math.round(aid),
    title: plan.explanation.title,
    lead: plan.explanation.lead ?? null,
    details: plan.explanation.details ?? [],
    url: safePlanUrl(plan.link.url),
  };
}

export type BuiltPlan = Awaited<ReturnType<typeof fetchPlan>>;

const PLAN_TTL = 60 * 60_000;
const MAX_CACHED_PLANS = 200;
const plans = new Map<string, { at: number; plan: Promise<BuiltPlan> }>();

// The same student asks for the same plan many times, so keep it for an hour.
export function buildPlan(input: PlanRequest): Promise<BuiltPlan> {
  const key = JSON.stringify([
    input.collegeId,
    input.major,
    input.state,
    input.familyIncome,
  ]);
  const hit = plans.get(key);
  if (hit && Date.now() - hit.at < PLAN_TTL) return hit.plan;

  const plan = fetchPlan(input);
  plans.delete(key);
  plans.set(key, { at: Date.now(), plan });
  plan.catch(() => plans.delete(key));
  if (plans.size > MAX_CACHED_PLANS) {
    const oldest = plans.keys().next().value;
    if (oldest) plans.delete(oldest);
  }
  return plan;
}

export function suggestBudget(plan: BuiltPlan) {
  const termBill = Math.max(
    0,
    Math.round((plan.annualTuition + plan.annualHousing - plan.annualAid) / 2),
  );
  const weeklyLiving = Math.round(plan.annualOther / 40);
  return { termBill, weeklyLiving };
}
