# Ripple

**One favor keeps going.** Ripple is a free campus favor exchange built for Cosmo Hacks 2026. Help a classmate and you earn credits. Spend them on help from anyone else on campus.

**[Open Ripple](https://ripple-cosmohacks.vercel.app)** and press **Try it as Maya**. It works best on a phone.

**Credits aren't money.** You can't buy them, you can't cash them out, and Ripple never charges anyone.

![Home](docs/screenshots/home.png)

## What it does

- **The campus.** The home page is a small 3D campus you walk around: a thumb stick on a phone, arrow keys on a computer, or tap where to go. Each person waiting stands where that help happens, such as the parking lot for rides. Walk up, help, and they follow you.
- **The wall.** The board is a pin-up wall. Notes with a crimson band need help, notes with an ink band offer it. Open one and answer it to tear off its credits. The same posts also come as a list.
- **Needs and offers.** Ask for help or offer it: tutoring, rides, textbooks, notes and anything else. Filter by kind or category.
- **Credits that are held until help happens.** Posting a need sets its credits aside. A helper presses **I got you**, and the poster confirms afterwards, which moves the credits. Cancelling an open need returns them all.
- **Your room.** Your profile is a dorm room that fills with things left by favors. Below it, a list shows every credit you earned, spent and have on hold.
- **Borrow less.** A what-if page built on GradBuddy. See below.
- **Try it without an account.** **Try it as Maya** signs in as a made-up student. Her data resets on every demo sign-in.

| Board | Borrow less |
| --- | --- |
| ![Board](docs/screenshots/board.png) | ![Borrow less](docs/screenshots/borrow-less.png) |

| Profile | Ask for help |
| --- | --- |
| ![Profile](docs/screenshots/profile.png) | ![Ask for help](docs/screenshots/post-need.png) |

<img src="docs/screenshots/mobile-home.png" alt="Home on a phone" width="260" /> <img src="docs/screenshots/mobile-board.png" alt="Board on a phone" width="260" />

## How GradBuddy fits

Students borrow to cover costs a classmate could sometimes cover for free: a textbook for one term, a ride home, a tutor. The **Borrow less** page asks one question. If a classmate covers something you were going to buy, how much less could you borrow?

Ripple does not pay loans, and credits have no dollar value. The saving is real only if the student asks their aid office for a smaller loan, so the page writes that note for them.

1. **Your loan as a tower.** `POST /v1/plan` takes a school, major, state and family income, and returns the amount borrowed, the monthly payment and the number of payments. The tower has one sheet for each day of repayment. Visitors can try their own school without signing in.
2. **What a favor changes.** You stand on top of the tower. Pick favors, the sheets you would no longer owe lift off, and you come down. Scroll to ride the rest of the way to campus. Ripple does this sum itself from the GradBuddy plan (`src/lib/ripple.ts`), using rough store prices.
3. **A note to the aid office.** It asks for a smaller loan, or how to return the money within 120 days.
4. **The weeks before aid lands.** From savings, the next bill and weekly costs, Ripple shows when money runs short (`src/lib/gap.ts`) and which offers on the board could help before then. GradBuddy can fill in typical costs for the school.
5. **Another major.** Plans the same school with a different major, side by side.

Colleges and majors come from `GET /v1/colleges` and `GET /v1/colleges/{id}/majors`. Calls run on the server in `src/server/gradbuddy.ts`, with rate limits, caching, and a zod check on every response. Before a visitor picks a school, the page shows a saved GradBuddy response for an economics student at UT Austin, and says it is an example.

## Tech stack

Next.js 15 (App Router), TypeScript, Tailwind CSS 4, tRPC 11, Prisma with PostgreSQL on Supabase, NextAuth v5 with Google, three.js for the campus, the wall, the tower and the room, Motion for the rest of the animation.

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
  app/                 routes: /, /board, /plan, /signin, /needs/new, /offers/new, /profile
    _components/       scene/ (3D), home/, feed/, post/, loan/, aid/, profile/, ui/
  server/
    api/routers/       need, offer, credit, aid
    gradbuddy.ts       GradBuddy Plan API client
  lib/                 loan and gap math, schemas, categories, helpers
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

`npm test` runs unit tests for the loan and gap math, form parsing, urgency sorting, ledger totals, rate limiting and the credit transfer logic (escrow, refund, lock order, daily cap).

## Known limits

- The gap is computed by Ripple from savings, the bill and weekly living costs. GradBuddy supplies the repayment plan and cost estimates.
- Store prices on Borrow less are rough estimates, and so are the days saved.
- Google sign-in needs the production redirect URI `https://<your-domain>/api/auth/callback/google` registered in Google Cloud.
- The demo account is shared, so two people using it at once see each other's changes.
