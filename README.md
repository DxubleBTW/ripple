# Ripple

**Ask for help. Be the help.** Ripple is a campus peer-help economy built for CosmoHacks 2026. Students post needs (tutoring, rides, textbooks, notes) and offers, earn credits by helping classmates, and spend credits when they need a hand. A GradBuddy integration shows each student when their money will run short before financial aid lands, then points them to community needs that can earn credits in time.

![Home](docs/screenshots/home.png)

## What it does

- **A campus you can touch.** The home page opens on an imagined campus of a few hundred dots. Tap, drag or scroll and helpers send credits to the students who need something, until the scattered crowd settles into one connected web.
- **Needs and offers board.** On a phone it is a deck of cards: swipe right for "I got you", left to skip, tap to flip, and undo the last skip. On a wider screen it is a grid of the same flip cards. Filter by category (All, Tutoring, Rides, Textbooks, Notes, Other).
- **Credits you can trust.** Posting a need holds its credits in escrow. A helper presses **I got you** to claim it, and the poster confirms once help happened, which releases the credits to the helper. Cancel an open need for a full refund. Offers transfer credits when claimed.
- **Full ledger.** Every move writes a `CreditTransaction`. The profile page shows your balance, earned and spent totals, your needs, your offers and the complete log.
- **Aid gap planner.** Enter your aid disbursement date, an upcoming bill, weekly living costs and savings. Ripple shows your savings as a pile of coins you drag through time: it drains, then turns into empty rings for the cash you are short. Try helping a neighbor and paler coins show what that help is worth. GradBuddy's Plan API builds the repayment plan.
- **Gap banner on the feed.** If a gap starts within 30 days, the feed shows the date and size of the gap, the needs that land before it (soonest first), the credits you would earn and what those credits are worth. Pick a need and the board brings up its card. A credit is valued at $10 of help you would otherwise pay for. That is an assumption, stated in the banner. Credits do not pay the bill, and the banner says how much cash is still missing.
- **Try it without Google.** On the sign-in page, "Try the demo as Maya" signs in as a seeded student. Her GradBuddy plan is a real API call, and the data resets on every demo sign-in.
- **Urgency.** Needs carry a needed-by date. Sort the board by newest, most urgent or most credits.
- **Works without the motion.** Every swipe has a button, the scrubber is a real range input, and `prefers-reduced-motion` shows the campus already settled. Layout is mobile first, with a bottom tab bar on phones.

| Board | Aid gap |
| --- | --- |
| ![Board](docs/screenshots/board.png) | ![Aid gap](docs/screenshots/aid-gap.png) |

| Profile | Post a need |
| --- | --- |
| ![Profile](docs/screenshots/profile.png) | ![Post a need](docs/screenshots/post-need.png) |

<img src="docs/screenshots/mobile-home.png" alt="Mobile home" width="260" /> <img src="docs/screenshots/mobile-board.png" alt="Mobile board" width="260" />

## How Ripple uses GradBuddy

Students rarely run out of money at a random moment. They run out in the weeks between a bill and the day financial aid lands. Ripple connects that moment to the community board.

1. The student picks their state, college and major. Ripple loads colleges and majors live from `GET /v1/colleges` and `GET /v1/colleges/{id}/majors`.
2. Ripple calls `POST https://plan.gradbuddy.io/v1/plan` with the student's college, major, state and family income. GradBuddy returns a loan plan: monthly payment, total borrowed, months to repay, a plain-language explanation and a link that opens the exact plan on GradBuddy. All of it is shown on the aid gap page.
3. Ripple computes the gap itself from the student's inputs. Starting with savings, it subtracts the upcoming bill, then subtracts living costs one week at a time until the disbursement date. Each week with a negative balance is a gap week, and the lowest balance is the gap amount (`src/lib/gap.ts`).
4. If the first gap week is within 30 days, the feed banner appears and lists needs the student could fulfill to earn credits.

Ripple uses the rest of the response too. `POST /v1/plan` reports the student's tuition, housing, other costs and estimated grants, and "Estimate with GradBuddy" turns those into a term bill and weekly living costs. The plan's income share and starting salary show how heavy the payment will be. "What if you chose a different major?" reprices the same college with another major. A status line reads `GET /health`. Lookups are cached for a day, links are checked to be https on gradbuddy.io, and every response is validated with zod. The calls run server side in `src/server/gradbuddy.ts` behind per-user rate limits.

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

Useful checks: `npm run typecheck`, `npx eslint src`, `npm test`, `npm run build`.

## Project layout

```
src/
  app/                 routes: /, /signin, /needs/new, /offers/new, /profile, /aid-gap
    _components/       feed/, home/, post/, profile/, aid/, ui/
  server/
    api/routers/       need, offer, credit, aid
    gradbuddy.ts       GradBuddy Plan API client
  lib/                 gap math, schemas, categories, helpers
prisma/schema.prisma   User, Need, Offer, CreditTransaction, AidPlan
```

## Design notes

- Escrow and confirmation. `need.create` debits the poster inside a transaction. `need.claim` uses a conditional `updateMany` so two helpers cannot both win. `need.confirm` releases the escrow, `need.cancel` refunds it. Needs created before escrow existed are charged at confirmation instead.
- Credit moves between users always touch the lower user id first, so two opposite transfers cannot deadlock. Debits are conditional (`credits >= amount`), so a balance never goes negative.
- A daily earning cap limits farming between throwaway accounts. Demo personas are exempt.
- Dates are calendar days. The disbursement date is stored as a UTC date and compared with the viewer's local calendar day, so daylight saving changes cannot add a week.
- Input is limited with zod everywhere, errors from the server are generic, and write endpoints have an in-memory rate limit. That limit is per server instance, which is enough for one deployment but not a replacement for an edge limiter.
- Sessions are JWTs so the demo sign-in works next to Google and pages avoid a session lookup in the database.

## Tests

`npm test` runs unit tests for the campus simulation, swipe decisions, the coin pile, the gap math, form parsing, urgency sorting, ledger totals, rate limiting and the credit transfer logic (escrow, refund, lock order, daily cap).

## Known limits

- The gap is computed by Ripple from savings, the bill and weekly living costs. GradBuddy supplies the repayment plan and cost estimates.
- Google sign-in needs the production redirect URI `https://<your-domain>/api/auth/callback/google` registered in Google Cloud.
- The demo account is shared, so two people using it at once see each other's changes.
