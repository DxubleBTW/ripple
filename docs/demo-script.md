# Ripple demo video script

A 2-to-3 minute screen recording with voiceover. No video exists yet; you record it. Shape follows Devpost's own advice: the app on screen in the first 10 seconds, what it is and who it is for inside 30 seconds, then the working demo with real data, and a close.

Target length: about 2:40. Voiceover is yours. Record at 390px-wide phone portrait for the campus, board and profile (they are built mobile-first), and switch to a desktop window only for the Borrow-less tower if you prefer it wider.

## Before you record

1. Open https://ripple-cosmohacks.vercel.app and press **Try it as Maya**. Every demo sign-in reseeds the data below, so sign out and back in to re-record.
2. Close other tabs and notifications. Turn the system volume up for the coin and chime sounds if you kept them.
3. Have a second browser signed in with Google if you want to show a real two-person confirm. The demo personas confirm instantly, so one person can complete the loop.

## The seeded demo data

| Item | Value |
| --- | --- |
| Student | Maya Chen, 12 credits |
| School and major | The University of Texas at Austin, Economics, Texas |
| Family income | $42,000 |
| Aid lands | about 35 days out |
| Next bill | $900, weekly costs $120, savings $700 |
| Waiting on the campus | a handful of needs: Calc II review (8), airport ride (5), proofread essay (6), borrow a textbook (4), Intro Stats notes (3) |
| Already claimed by Maya | "Help setting up R for my stats lab" (4), waiting on Jordan |
| GradBuddy plan (live API) | borrow about $68,000, about $1,277 a month, 77 payments |

## Script

| Time | On screen | Voiceover |
| --- | --- | --- |
| 0:00 | Black screen, one line of text, then the campus home page fades up with Maya among other students. | "You need a ride to the airport at 6am. A tutor before Thursday. Someone two doors down could do it for free. You will never find them." |
| 0:08 | You nudge the thumb stick and walk Maya toward a classmate with a crimson marker. | "This is Ripple. A campus that trades favors." |
| 0:14 | Walk up to the student. A card slides up: "Calc II review, 8 credits." Press **I got you**. They fall in behind Maya and follow her. | "You walk up and help. You earn eight credits, and they follow you. One favor keeps going." |
| 0:26 | The red band: "Credits aren't money. You can't buy them, you can't cash them out, nobody takes a cut." | "Credits aren't money. A credit is a favor for a favor. You can't buy one and you can't cash one out. Do a favor, and you're owed one back." |
| 0:36 | Tap through to **The board**. It is a pin-up wall of notes: crimson bands ask for help, ink bands offer it. Filter to Rides. | "The board is a wall of real asks from campus. Red notes need a hand, dark notes offer one. Filter to what you can do." |
| 0:50 | Open a note. Read the ask and the person. Press **I got you**; a confirm sheet appears; confirm. The note tears off its credits and the navbar balance rolls up. | "Open one, say you've got it. The credits are held the moment someone posts, so this is real, not a promise. They release when the poster confirms the help happened." |
| 1:08 | Cut to **Borrow less**. The starting example tower is already there: one sheet per day of loan repayment, labelled borrow about $68,000, about $1,277 a month. | "A favor is worth more than it looks. This tower is a real loan plan: every sheet is one day you'd spend paying it back." |
| 1:24 | Pick two or three favors from the list (borrow a textbook for a term, a ride home). Sheets lift off the top of the tower and Maya rides down. The dollar figure drops. | "Now pick favors a classmate could cover for free. A textbook for one term. A ride home. Each one is money you don't borrow, so the tower comes down and you climb off sooner." |
| 1:42 | The aid-office note appears: ask for a smaller loan, or return it within 120 days. | "Ripple doesn't pay your loan, and credits have no cash value. The saving is only real if you borrow less, so Ripple writes the note to your aid office for you." |
| 1:54 | Scroll to the gap section: the weeks before aid lands, where money runs short, and the offers on the board that could cover it. | "It also shows the weeks before aid arrives when you run short, and the offers on the board that land in time." |
| 2:06 | Tap to **Your room**. The dorm room has filled with keepsakes from favors. Open one. Below, the ledger of earned, spent and held credits. | "Your profile is a room that fills up with what your favors left behind. Under it, every credit you earned, spent, or have on hold." |
| 2:18 | Back to the campus home, the crowd now connected behind Maya. | "It's a real app: you walk the campus, answer the wall, watch the loan come down. The loan plans are live, not mocked." |
| 2:30 | Hold on the headline. | "Not money. A favor for a favor. That's how a campus takes care of itself. One favor keeps going. That's Ripple." |

## Click path

Home (walk, I got you) -> red band -> /board (filter, open, I got you, confirm) -> /plan (tower, pick favors, aid note, gap) -> /profile (open a keepsake, ledger) -> home.

## Shot list

1. Campus walk and the first "I got you", follower appears (0:00).
2. "Credits aren't money" band (0:24).
3. Board wall, filter, open, confirm, balance roll (0:36).
4. Borrow-less tower at the example plan (1:08).
5. Favors lift sheets, tower descends, dollar figure drops (1:24).
6. Aid-office note (1:42).
7. Gap weeks and matching offers (1:54).
8. Profile room and ledger (2:06).
9. Headline close (2:30).

## Why this wins, by criterion

- **Creativity:** the whole app is one metaphor you move through, not a form. Walking up to help, a wall you tear credits off, a loan drawn as a tower you descend.
- **Functionality:** the demo shows the real claim-then-confirm credit loop, a live balance, and a real GradBuddy API plan, all without a Google account.
- **Technical:** Next.js 15, tRPC, Prisma, NextAuth, three.js, and a server-side GradBuddy client with rate limits, caching and validation. Credits are escrowed in a transaction so they can't be duplicated or drained.
- **Impact and theme fit:** it helps students two ways at once, free help now and less borrowed later, and writes the aid-office note that makes the saving real.
- **Presentation:** one story, real seeded data, demo mode for judges, stated honestly where the saving is and isn't real.
- **The loan tie-in:** the loan plan drives the centerpiece, not a footnote. Borrow less is built entirely on the live plan data, and the page is careful about what credits can and can't do.

## Notes

- Numbers on screen follow today's date; read the real figures off the screen if they differ.
- You do not need to name the division or the sponsor prize in the video; that is in the Devpost form. Let the app make the case.
- Say, once, that the repayment plan is real loan data and that Ripple computes the favor savings and the gap.
- Mention workshop attendance only if you attended live and filed the form.
- Don't claim a dollar amount of returns or savings the app doesn't show.
