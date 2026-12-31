# Ripple

**Ask for help. Be the help.** Ripple is a campus peer-help economy built for CosmoHacks 2026. Students post needs (tutoring, rides, textbooks, notes) and offers, earn credits by helping classmates, and spend credits when they need a hand. A GradBuddy integration shows each student when their money will run short before financial aid lands, then points them to community needs that can earn credits in time.

![Home](docs/screenshots/home.png)

## What it does

- **Needs and offers board.** Every open request or offer in one feed, filterable by category (All, Tutoring, Rides, Textbooks, Notes, Other).
- **Credits that move.** Press **I got you** on a need and the poster's credits transfer to you. Claim an offer and your credits transfer to the offerer. Both run inside one database transaction, so credits never duplicate or go negative.
- **Full ledger.** Every earn and spend writes a `CreditTransaction`. The profile page shows your balance, earned and spent totals, your needs, your offers and the complete log.
- **Aid gap planner.** Enter your aid disbursement date, an upcoming bill, weekly living costs and savings. Ripple maps the weeks you will be short and builds a repayment plan with the GradBuddy Plan API.
- **Gap banner on the feed.** If a gap starts within 30 days, the feed shows: "You have a $X gap on [date]" with the highest-paying needs you could fulfill to earn credits this week.
- **Designed to feel alive.** Kinetic headline, parallax ripples, magnetic buttons, cursor spotlights on cards, sliding filter tabs, animated counters, page transitions and a click ripple. Motion respects `prefers-reduced-motion`. Layout is mobile first, with a bottom tab bar on phones.

| Board | Aid gap |
| --- | --- |
| ![Board](docs/screenshots/board.png) | ![Aid gap](docs/screenshots/aid-gap.png) |

| Profile | Post a need |
| --- | --- |
| ![Profile](docs/screenshots/profile.png) | ![Post a need](docs/screenshots/post-need.png) |

<img src="docs/screenshots/mobile-home.png" alt="Mobile home" width="260" /> <img src="docs/screenshots/mobile-board.png" alt="Mobile board" width="260" />

## The GradBuddy integration story

Students rarely run out of money at a random moment. They run out in the weeks between a bill and the day financial aid lands. Ripple connects that moment to the community board.

1. The student picks their state, college and major. Ripple loads colleges and majors live from `GET /v1/colleges` and `GET /v1/colleges/{id}/majors`.
2. Ripple calls `POST https://plan.gradbuddy.io/v1/plan` with the student's college, major, state and family income. GradBuddy returns a loan plan: monthly payment, total borrowed, months to repay, a plain-language explanation and a link that opens the exact plan on GradBuddy. All of it is shown on the aid gap page.
3. Ripple computes the gap itself from the student's inputs. Starting with savings, it subtracts the upcoming bill, then subtracts living costs one week at a time until the disbursement date. Each week with a negative balance is a gap week, and the lowest balance is the gap amount (`src/lib/gap.ts`).
4. If the first gap week is within 30 days, the feed banner appears and lists needs the student could fulfill to earn credits.

The GradBuddy calls run server side in `src/server/gradbuddy.ts`, with zod validation of every response and a 30 second timeout. Lookup routes are cached for a day, as the API recommends.

## Tech stack

Next.js 15 (App Router), TypeScript, Tailwind CSS 4, tRPC 11, Prisma with PostgreSQL on Supabase, NextAuth v5 with Google, Motion for animation.

## Run it locally

1. Install dependencies.

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in:

   | Variable | Value |
   | --- | --- |
   | `AUTH_SECRET` | `npx auth secret` |
   | `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Google Cloud OAuth client. Redirect URI: `http://localhost:3000/api/auth/callback/google` |
   | `DATABASE_URL` | PostgreSQL connection string (Supabase or local) |

3. Create the tables and generate the Prisma client.

   ```bash
   npx prisma db push
   ```

4. Start the app and open http://localhost:3000.

   ```bash
   npm run dev
   ```

Useful checks: `npm run typecheck`, `npm run lint`, `npm run build`.

## Project layout

```
src/
  app/                 routes: /, /needs/new, /offers/new, /profile, /aid-gap
    _components/       feed/, home/, post/, profile/, aid/, ui/
  server/
    api/routers/       need, offer, credit, aid
    gradbuddy.ts       GradBuddy Plan API client
  lib/                 gap math, schemas, categories, helpers
prisma/schema.prisma   User, Need, Offer, CreditTransaction, AidPlan
```

## Design notes

- A need's credits are not held in escrow when it is posted. The poster must have enough credits at posting time and again when someone fulfills it. If the poster has spent them in between, the fulfillment is rejected and nothing moves.
- Fulfilling and claiming use a conditional update inside a transaction, so two people pressing the button at once cannot both succeed.
- Nobody can fulfill or claim their own post.
