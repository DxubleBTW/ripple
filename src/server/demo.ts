import { db } from "~/server/db";
import { buildPlan } from "~/server/gradbuddy";

export const DEMO_STUDENT_ID = "demo-maya";

const DAY = 86_400_000;

const PERSONAS = [
  { id: DEMO_STUDENT_ID, name: "Maya Chen", credits: 12 },
  { id: "demo-jordan", name: "Jordan Reyes", credits: 40 },
  { id: "demo-priya", name: "Priya Natarajan", credits: 40 },
  { id: "demo-sam", name: "Sam Okafor", credits: 40 },
  { id: "demo-lena", name: "Lena Brooks", credits: 40 },
] as const;

const DEMO_IDS: string[] = PERSONAS.map((persona) => persona.id);

const NEEDS = [
  {
    id: "demo-need-calc",
    by: "demo-jordan",
    title: "Calc II midterm review, 90 minutes",
    description:
      "Series and integration by parts are my weak spots. Library study room works.",
    category: "tutoring",
    credits: 8,
    days: 3,
    contact: "Text Jordan at the library front desk board",
  },
  {
    id: "demo-need-ride",
    by: "demo-priya",
    title: "Ride to the airport Friday 6am",
    description:
      "One suitcase, leaving from the north dorms. I will cover tolls.",
    category: "ride",
    credits: 5,
    days: 5,
    contact: "Message Priya on the dorm group chat",
  },
  {
    id: "demo-need-essay",
    by: "demo-lena",
    title: "Proofread a 5-page scholarship essay",
    description: "Looking for a second pair of eyes on structure and grammar.",
    category: "other",
    credits: 6,
    days: 2,
    contact: "Email Lena through the campus directory",
  },
  {
    id: "demo-need-book",
    by: "demo-sam",
    title: "Borrow the Organic Chemistry textbook for a week",
    description:
      "Need chapters 5 to 8 before the quiz. Returned in perfect shape.",
    category: "textbook",
    credits: 4,
    days: 4,
    contact: "Sam is in the chemistry commons most afternoons",
  },
  {
    id: "demo-need-notes",
    by: "demo-sam",
    title: "Lecture notes for Intro Stats, weeks 3 to 5",
    description: "Missed three lectures to travel for an interview.",
    category: "notes",
    credits: 3,
    days: 7,
    contact: "Share a PDF link by email",
  },
] as const;

const OFFERS = [
  {
    id: "demo-offer-resume",
    by: "demo-priya",
    title: "30-minute resume review",
    description: "Former recruiting intern. I will mark up your resume live.",
    category: "other",
    credits: 3,
    cashValue: 40,
  },
  {
    id: "demo-offer-python",
    by: "demo-jordan",
    title: "Python tutoring for intro CS",
    description: "Loops, functions, and debugging. One hour sessions.",
    category: "tutoring",
    credits: 6,
    cashValue: 35,
  },
  {
    id: "demo-offer-costco",
    by: "demo-sam",
    title: "Car ride to the grocery store",
    description: "Saturday mornings, space for four people and their bags.",
    category: "ride",
    credits: 2,
    cashValue: 18,
  },
] as const;

// Favors Maya already received, so her plan opens with something in it.
const PAST_OFFERS = [
  {
    id: "demo-offer-statsbook",
    by: "demo-sam",
    title: "Intro Stats textbook for the term",
    description: "Third edition, a few notes in the margins.",
    category: "textbook",
    credits: 4,
    cashValue: 85,
  },
  {
    id: "demo-offer-ridehome",
    by: "demo-lena",
    title: "Ride home for fall break",
    description: "Leaving Friday at noon, back Sunday night.",
    category: "ride",
    credits: 3,
    cashValue: 45,
  },
] as const;

const SEED_NEED_IDS: string[] = [...NEEDS.map((n) => n.id), "demo-need-r"];
const SEED_OFFER_IDS: string[] = [...OFFERS, ...PAST_OFFERS].map((o) => o.id);

const utcMidnight = (offsetDays: number) => {
  const now = new Date();
  return new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) +
      offsetDays * DAY,
  );
};

async function resetUsers() {
  for (const persona of PERSONAS) {
    await db.user.upsert({
      where: { id: persona.id },
      create: {
        id: persona.id,
        name: persona.name,
        email: `${persona.id}@demo.ripple.invalid`,
        credits: persona.credits,
        isDemo: true,
      },
      update: { name: persona.name, credits: persona.credits, isDemo: true },
    });
  }
}

async function resetPosts() {
  await db.need.deleteMany({
    where: { createdById: { in: DEMO_IDS }, id: { notIn: SEED_NEED_IDS } },
  });
  await db.offer.deleteMany({
    where: { createdById: { in: DEMO_IDS }, id: { notIn: SEED_OFFER_IDS } },
  });

  for (const need of NEEDS) {
    const data = {
      title: need.title,
      description: need.description,
      category: need.category,
      credits: need.credits,
      contact: need.contact,
      neededBy: utcMidnight(need.days),
      createdById: need.by,
      escrowed: true,
      fulfilled: false,
      fulfilledById: null,
      cancelled: false,
      claimedById: null,
      claimedAt: null,
    };
    await db.need.upsert({
      where: { id: need.id },
      create: { id: need.id, ...data },
      update: data,
    });
  }

  const mayaNeed = {
    title: "Help setting up R for my stats lab",
    description: "Installing R and RStudio and running the first notebook.",
    category: "tutoring",
    credits: 4,
    cashValue: 30,
    contact: "Meet in the computer lab on Thursday",
    neededBy: utcMidnight(3),
    createdById: DEMO_STUDENT_ID,
    escrowed: true,
    fulfilled: false,
    fulfilledById: null,
    cancelled: false,
    claimedById: "demo-jordan",
    claimedAt: new Date(),
  };
  await db.need.upsert({
    where: { id: "demo-need-r" },
    create: { id: "demo-need-r", ...mayaNeed },
    update: mayaNeed,
  });

  for (const offer of [...OFFERS, ...PAST_OFFERS]) {
    const past = PAST_OFFERS.some((p) => p.id === offer.id);
    const data = {
      title: offer.title,
      description: offer.description,
      category: offer.category,
      credits: offer.credits,
      cashValue: offer.cashValue,
      createdById: offer.by,
      claimed: past,
      claimedById: past ? DEMO_STUDENT_ID : null,
      cancelled: false,
    };
    await db.offer.upsert({
      where: { id: offer.id },
      create: { id: offer.id, ...data },
      update: data,
    });
  }
}

async function resetLedger() {
  await db.$transaction(async (tx) => {
    // Two people can sign in as Maya at once. Without the lock, both resets
    // would add her history.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(7411)`;
    await tx.creditTransaction.deleteMany({
      where: { userId: { in: DEMO_IDS } },
    });
    await tx.creditTransaction.createMany({
      data: [
        { userId: DEMO_STUDENT_ID, amount: 5, reason: "Welcome bonus" },
        {
          userId: DEMO_STUDENT_ID,
          amount: 9,
          reason: "Earned: helped with Intro Stats office hours",
        },
        {
          userId: DEMO_STUDENT_ID,
          amount: -4,
          reason: "Held for: Help setting up R for my stats lab",
          refId: "demo-need-r",
        },
        {
          userId: DEMO_STUDENT_ID,
          amount: 2,
          reason: "Earned: Library tour for new students was claimed",
        },
        {
          userId: DEMO_STUDENT_ID,
          amount: 7,
          reason: "Earned: helped with a chem lab write-up",
        },
        {
          userId: DEMO_STUDENT_ID,
          amount: -4,
          reason: "Spent: claimed Intro Stats textbook for the term",
          refId: "demo-offer-statsbook",
        },
        {
          userId: DEMO_STUDENT_ID,
          amount: -3,
          reason: "Spent: claimed Ride home for fall break",
          refId: "demo-offer-ridehome",
        },
      ],
    });
  });
}

async function resetAidPlan() {
  const input = {
    collegeId: "228778",
    collegeName: "The University of Texas at Austin",
    major: "Economics",
    state: "TX",
    familyIncome: 42_000,
  };

  const plan = await buildPlan(input).catch(() => null);

  const data = {
    ...input,
    disbursementDate: utcMidnight(35),
    billAmount: 900,
    weeklyLiving: 120,
    savings: 700,
    monthlyPayment: plan?.monthlyPayment ?? null,
    totalBorrowed: plan?.totalBorrowed ?? null,
    repaymentMonths: plan?.repaymentMonths ?? null,
    planTitle: plan?.title ?? null,
    planLead: plan?.lead ?? null,
    planUrl: plan?.url ?? null,
    planKind: plan?.kind ?? null,
    incomeSharePct: plan?.incomeSharePct ?? null,
    firstYearLoans: plan?.firstYearLoans ?? null,
    startingSalary: plan?.startingSalary
      ? Math.round(plan.startingSalary)
      : null,
    planDetails: plan ? JSON.stringify(plan.details.slice(0, 4)) : null,
  };

  await db.aidPlan.upsert({
    where: { userId: DEMO_STUDENT_ID },
    create: { ...data, userId: DEMO_STUDENT_ID },
    update: data,
  });
}

export async function resetDemo() {
  await resetUsers();
  await resetPosts();
  await resetLedger();
  await resetAidPlan();
  return db.user.findUniqueOrThrow({ where: { id: DEMO_STUDENT_ID } });
}
