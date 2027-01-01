# Ripple demo script (2 minutes)

This is a script for a video you record yourself. No video exists yet. CosmoHacks asks for a 2 to 3 minute demo that states the division first, so the opening line names College+.

## Before you record

1. Run the app (`npm run build && npm start`) or use the deployed URL.
2. Open `/signin` and press **Try the demo as Maya**. Every demo sign-in reseeds the data below, so sign out and in again to re-record a take.
3. Use a 1280 by 800 window. Keep the credit badge in the top bar visible.
4. Optional: record one pass on a phone-sized window (390 px) for a cutaway.

## Exact demo data (seeded by the demo sign-in)

| Item | Value |
| --- | --- |
| Student | Maya Chen, 12 credits |
| College and major | The University of Texas at Austin, Economics, TX |
| Family income | $42,000 |
| Aid lands | 35 days from today |
| Upcoming bill | $900 |
| Living costs | $120 per week |
| Savings | $700 |
| Resulting gap | about $800, opening the first week |
| Open needs | Proofread a scholarship essay (6, due in 2 days), Calc II midterm review (8, 3 days), Organic Chemistry textbook (4, 4 days), Airport ride (5, 5 days), Intro Stats notes (3, 7 days) |
| Waiting on Maya | "Help setting up R for my stats lab" (4 credits), claimed by Jordan |
| Need to post live | "Help me practice my interview answers", 3 credits, category Other, needed in 4 days |

The GradBuddy plan on the aid page is a live call to `plan.gradbuddy.io`, not stored text.

## Script

| Time | On screen | Voiceover | Criterion |
| --- | --- | --- | --- |
| 0:00 | Close-up on a calendar page. Cut to the Ripple home hero. | "I'm presenting in the College+ division. Every student knows the gap: the bill is due in two weeks, and financial aid lands in five. Ripple helps you cross it." | Impact and theme fit |
| 0:15 | `/signin`. Click **Try the demo as Maya**. The board loads. The navbar badge reads 12. Scroll the board slowly. | "This is Maya. She signs in with Google, or with this demo account so you can try it. The board holds needs and offers from her campus, and every post has a credit price." | Functionality |
| 0:35 | Click **Post a need** at the top of the board. Fill in the title, pick Other, press the stepper to 3, choose a needed-by date, submit. The badge drops from 12 to 9. | "Maya posts a need for three credits. Those credits are held in escrow the moment she posts, so a helper can trust the offer. Her balance drops now, and she gets a full refund if she cancels." | Technical implementation |
| 0:50 | Back on the board, flip "Calc II midterm review" (on a phone, swipe it right), press **I got you**, then confirm in the sheet. The sheet says 8 credits landed. The navbar counter rolls from 9 up to 17. | "Now Maya helps someone else. She flips the card, says I got you, and confirms. Her balance rolls up by eight. When a real student posts, they confirm that help happened and the credits release. Claim, confirm, and refund are all conditional database updates in one transaction, so two helpers can't both win." | Technical implementation and functionality |
| 1:10 | Click **Aid gap**. Point to the GradBuddy status line, then drag the scrubber from today to aid day: the coins drain and turn into empty rings. Press **Help a neighbor** and pale coins drop in for the help she earned. Scroll to the GradBuddy plan card and open the link. | "Here is the part that makes Ripple different. Maya enters when aid lands, what's due, and her weekly costs. GradBuddy's Plan API builds her plan for UT Austin and Economics: the loans, a monthly payment of just under thirteen hundred dollars, and a link to the exact plan. Ripple shows her savings as coins, and she can drag through every week until aid lands." | Creativity and theme fit |
| 1:25 | Click **Estimate with GradBuddy**, then scroll to **What if you chose a different major?** and compare against another major from the list, for example Computer Science. | "GradBuddy also prices tuition, housing and aid for her school, so the estimate fills in her bill. And she can compare majors: same college, different payment and starting salary." | Technical implementation |
| 1:35 | Go to **Board**. The aid gap banner is at the top. Click one suggested need and the board brings up its card. Point to the line about credits and the cash still missing. | "On the board, the gap follows her. Ripple lists the needs that land before the gap opens, soonest first, and says: help with these three, earn eighteen credits, about a hundred and eighty dollars of help she won't pay cash for. She still needs eight hundred in cash. Credits don't pay a bill, and we say so. They cover help Maya would otherwise buy." | Creativity and impact |
| 1:50 | Click **Profile**. Show the balance coins and the escrow tray, then the ledger. Switch to **Needs** and show **Confirm Jordan helped** on the R lab need. | "Her profile is the full ledger: every earn, spend, hold and refund. Jordan helped with her R lab, and she confirms it here." | Presentation |
| 1:55 | Return to the hero. Hold on **Ask for help. Be the help.** | "Ripple turns the gap between a bill and your aid into a community. Ask for help. Be the help." | Presentation |

## Click path

`/signin` → Try the demo as Maya → `/` (board) → `/needs/new` (post) → `/` (I got you on Calc II) → `/aid-gap` (status line, gap, plan card, Estimate, Compare) → `/` (gap banner) → `/profile` (Credits tab, then Needs tab, Confirm).

## Shot list

1. Calendar close-up, then hero (0:00).
2. Sign-in page with the demo button (0:15).
3. Board scroll with badge at 12 (0:20).
4. Post form: stepper, date picker, submit, badge 12 to 9 (0:35).
5. Flip or swipe, I got you, confirm sheet, badge roll 9 to 17 (0:50).
6. Aid gap: status line, scrub the coin pile to aid day, help a neighbor (1:10).
7. GradBuddy plan card, then the opened GradBuddy link in a new tab (1:15).
8. Estimate button, compare table (1:25).
9. Gap banner with the three needs (1:35).
10. Profile coin trays, ledger, Needs tab, Confirm (1:50).
11. Hero hold with the closing line (1:55).

## Notes for the recording

- Numbers on screen follow today's date. Read the real figures from the screen if they differ from the script.
- The gap amount is Ripple's own calculation (savings minus bill minus weekly costs). Say that GradBuddy supplies the repayment plan and cost estimates.
- To show claim-then-confirm with a real second person, sign in with Google on a second browser. Demo personas confirm instantly so a single person can complete the flow.
- Mention workshop attendance only if you attended live and submitted the form.
