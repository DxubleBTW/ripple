# Ripple — Devpost submission copy

Paste-ready text for the Cosmo Hacks 2026 submission. Division: College+. Also entering the GradBuddy track.

---

## Project name
Ripple

## Elevator pitch (one line, the Devpost tagline field)
A campus favor exchange where credits aren't money. Help a classmate, earn a credit, spend it on help from anyone else, and borrow a little less for school.

## Built with (tags)
next.js, typescript, tailwindcss, trpc, prisma, postgresql, supabase, next-auth, three.js, motion, gradbuddy, vercel

## "Try it out" links
- Live app: https://ripple-cosmohacks.vercel.app (press "Try it as Maya", no account needed)
- Code: https://github.com/DxubleBTW/ripple
- GradBuddy Plan API: https://plan.gradbuddy.io

---

## Ripple

One favor keeps going.

Ripple is a free campus favor exchange. Help a classmate and you earn a credit. Spend it on help from anyone else on campus. Credits aren't money: you can't buy them, you can't cash them out, and Ripple never takes a cut. They only turn into help.

On most campuses the person who could help you is two doors down, and you never find them. Ripple is how you find them, and how the next person finds you.

## Why it is useful

It is for students, and for the campus as a whole.

- **Help now, for free.** A ride to the airport, a Calc II hour before the midterm, a textbook for one term, last week's notes. Someone nearby can cover it, and a credit is all it costs.
- **Credits can't be hoarded or sold.** Everyone starts with five. You can't buy more and you can't cash them out. The only thing a credit does is get you help, so the incentive is to help, not to collect.
- **Help is held, not promised.** Posting a need sets its credits aside at that moment. A helper says "I got you," and the poster confirms once the help actually happened. Nobody can take credits by clicking a button, and cancelling a need nobody has answered refunds it in full.
- **It connects to what students actually borrow for.** The "Borrow less" page takes a real GradBuddy loan plan and asks one question: if a classmate covers something you were going to buy, how much less could you borrow? It then writes the note to your aid office, because the saving is only real if you ask for a smaller loan.

## How GradBuddy fits

Students borrow to cover costs a classmate could sometimes cover for free. The "Borrow less" page is built entirely on the GradBuddy Plan API.

1. **Your loan is a tower.** `POST /v1/plan` takes a school, major, state and family income and returns the amount borrowed, the monthly payment and the number of payments. Ripple draws one thin sheet for every day you would spend repaying it. You can try your own school without signing in.
2. **A favor takes sheets off the top.** Pick favors a classmate could cover. Ripple works out, from the GradBuddy plan, what each borrowed dollar costs by the last payment, so an $85 textbook you don't buy lifts more than $85 off the tower. You ride down.
3. **A note to the aid office.** Ripple does not pay loans and credits have no dollar value, so the page writes the student a note asking for a smaller loan, or how to return money within 120 days.
4. **The weeks before aid lands.** From savings, the next bill and weekly costs, Ripple shows the weeks money runs short and which offers on the board could help before then. GradBuddy fills in typical costs for the school.
5. **Another major.** It plans the same school with a different major, side by side.

Lookups come from `GET /v1/colleges` and `GET /v1/colleges/{id}/majors`. Every call runs on the server with rate limits, caching (a day for school and major lists, an hour for plans), and a zod check on the response. Before anyone picks a school, the page shows a saved GradBuddy plan for an economics student at UT Austin and says it is an example.

## How we built it

- **Next.js 15 (App Router) and TypeScript** across the app, deployed on Vercel.
- **Four 3D worlds in three.js.** The home page is a campus you walk around with a thumb stick or arrow keys. The board is a pin-up wall. "Borrow less" is the loan tower you descend. Your profile is a dorm room that fills with keepsakes from favors. Without WebGL every page still works: the campus and the board become plain lists.
- **tRPC 11 and Prisma on PostgreSQL (Supabase)** for needs, offers, credits and saved plans.
- **NextAuth v5** with Google, plus a one-press demo sign-in as "Maya" so judges can try everything without an account.
- **A credit ledger that can't go wrong.** Posting a need debits the poster inside a transaction. A claim uses a conditional update so two helpers can't both win. Confirming releases the held credits; cancelling refunds them. Transfers always lock the lower user id first so two opposite transfers can't deadlock, and debits are conditional so a balance never goes negative. A daily earning cap limits farming between throwaway accounts.
- **A careful GradBuddy client** in `src/server/gradbuddy.ts`: server-side only, rate-limited, cached, zod-validated, with share links checked to be https on gradbuddy.io.
- **Tested.** Unit tests cover the loan and gap math, form parsing, the credit transfer logic, ledger totals and rate limiting. `tsc`, ESLint and the production build all pass.

## How we used AI

We used AI coding tools, T3 Code and Claude Code, and want to be clear about it. Claude Code wrote much of the code for the current design, including the 3D scenes, along with tests. It also helped with this write-up and the diagrams. We set the idea and the rules for credits, chose the colors, layouts and pages from several versions it made, and turned down the ones that didn't fit. No AI model runs inside Ripple itself: the loan numbers come from the GradBuddy API and plain math in our code.

## Challenges we ran into

- **Making a "favor economy" feel honest.** Credits look like a currency, so the whole design works to say they are not one. They can't be bought or sold, the copy says so plainly, and the savings page refuses to claim a dollar figure the app can't back up.
- **Turning a loan plan into something you feel.** A monthly payment is abstract. Drawing the plan as a tower of days, and letting a favor physically lift days off it, took the API's numbers and made them mean something without overstating them.
- **Credit integrity under races.** The first version let a helper's click move credits with no confirmation and no escrow, so any user could drain a poster. Reworking it into hold, claim, confirm and refund, inside transactions with a fixed lock order, was the hardest backend work.
- **3D that still works on a cheap phone.** Each scene is capped, paused when off-screen, respects reduced motion, and has a version without 3D, so the experience degrades instead of breaking.

## Accomplishments we're proud of

- A submission a judge can open and use in ten seconds, with no account, on a phone.
- A loan feature that is genuinely built on the GradBuddy API, not decorated with it, and that is honest about what it can and can't save.
- A credit system that can't duplicate, drain or deadlock, with tests to show it.

## What we learned

- The honest version of a rewards system is more convincing than a flashy one. Saying out loud what credits can't do made the idea stronger.
- An API is most useful when its numbers change what the user sees and does, not when they sit in a card.

## What's next for Ripple

- Campus-by-campus boards, tied to the school on your plan.
- A way for a helper and a poster to message once a need is claimed.
- Let the aid-office note export as a filled form for common schools.
- A real pause control on the campus animation, for accessibility.

---

## Notes for filling in the form (not part of the text)

- Pictures, all in `docs/pictures/`. Suggested order: `thumbnail.png`, `site-campus.png`, `site-board.png`, `site-borrow-less.png`, `site-room.png`, `glance.png`, `one-favor.png`, `tower.png`, `how-it-runs.png`. The `site-` files are screenshots of the app. The rest are drawn by `python docs/pictures/diagrams.py`.
- Read "How we used AI" and correct anything that isn't right. Add any other AI tools you used.
- Video: upload the one from `docs/demo-script.md` once recorded, set it public or unlisted, and put the link in the video field.
- State the College+ division in the video's first line, and attach the GradBuddy track if the form has a track picker.
