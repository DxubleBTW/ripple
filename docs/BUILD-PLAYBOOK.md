# Ripple build playbook

How this project was taken from an in-progress hackathon repo to a deployed app, a Devpost submission, and an animated demo video. Hand this to any Claude Code (or similar agent) and it can reproduce the whole process. Windows + PowerShell throughout; adjust paths for another machine.

The work ran in the T3 Code / Kiro harness with a preview browser and background `claude -p` runs. None of that is required; the steps below work from a plain terminal with the named CLIs installed.

---

## 0. The project in one paragraph

Ripple is a campus favor exchange for CosmoHacks 2026 (College+ division, also the GradBuddy Best Overall track). Students post needs and offers, earn a credit by helping, and spend credits on help from anyone else. A "Borrow less" page uses the live GradBuddy Plan API to show how favors let a student borrow less. Stack: Next.js 15 App Router, TypeScript, Tailwind 4, tRPC 11, Prisma 6 on Supabase Postgres, NextAuth v5 (Google + a demo login), three.js for the 3D scenes, Motion for the rest. Live at https://ripple-cosmohacks.vercel.app, repo at https://github.com/DxubleBTW/ripple (branch `master`).

## Standing rules (do not break)

- No comments anywhere in code (TS, TSX, CSS, JS). Put notes in README/markdown instead.
- Small, focused components; split files over ~150 lines.
- Mobile first. Verify at 360 and 390px before desktop. No horizontal overflow. 44px tap targets.
- Accessibility: keyboard path for every control, `prefers-reduced-motion` respected, body contrast >= 4.5:1, canvases `aria-hidden` with a text summary.
- Commits use the existing git identity, messages like `feat:` / `fix:`, NEVER a Co-authored-by trailer or any agent identity.
- Never print or commit `.env`. No destructive DB commands. `prisma db push` only (never migrate reset).
- Before claiming anything works: run `npx tsc --noEmit`, `npx eslint src`, `npx vitest run`, `npx next build`, and report the real output.

---

## 1. Join the repo and audit first

1. Read everything before changing anything. Read the target branch through a throwaway git worktree so the working tree is untouched:
   `git worktree add --detach $env:TEMP\audit origin/main; ... ; git worktree remove --force $env:TEMP\audit`.
2. Produce a prioritized audit (P0..P3) under fixed headings: bugs and races, security, accessibility, performance, mobile, and rubric gaps. Cite file:line. Do not fix yet.
3. On Windows, PowerShell mangles binary pipes (`git archive | tar`) and splits on `&&`. Use a worktree, run one command per call, and write files as UTF-8 without BOM (a BOM breaks `prisma validate` and ESLint).

## 2. The highest-value fixes (what actually moved the needle)

- **Credit integrity was the top bug.** The original let any user drain a poster's balance on one click. Reworked to escrow + claim-then-confirm:
  - `need.create` debits (holds) the poster inside a transaction.
  - `need.claim` uses a conditional `updateMany` so two helpers can't both win.
  - `need.confirm` releases the held credits to the helper; `need.cancel` refunds.
  - All transfers lock the lower user id first (no deadlock); debits are conditional (`credits >= amount`) so a balance never goes negative.
  - A daily earn cap limits farming between throwaway accounts.
  - This logic lives in `src/server/credits.ts` and is unit-tested with an in-memory store.
- **Server hardening:** zod limits on every input, generic error messages, an in-memory per-user rate limiter, GradBuddy share links validated to be https on gradbuddy.io, security headers in `next.config.js`, DB indexes.
- **Calendar-day gap math** (`src/lib/gap.ts`): store the disbursement date as a UTC date, compare against the viewer's local calendar day, so daylight-saving can't add a week. Fully unit-tested.
- **Demo mode:** a NextAuth Credentials provider ("Try it as Maya") that reseeds fixed `demo-*` rows, so judges need no Google account. Sessions are JWT so demo and Google coexist and pages skip a DB session lookup.
- **Tests:** Vitest. Cover the pure logic (gap, feed sort, ledger, rate limit) and the credit transfer logic. A throwaway end-to-end test drove the tRPC callers against the live DB and cleaned up after itself; never commit that.

## 3. Deploy to Vercel

1. `vercel login` (device code; the human approves in a browser).
2. `vercel link --yes --project ripple`.
3. Set env from `.env` WITHOUT printing it: parse `.env` in PowerShell and pipe each value into `vercel env add <KEY> production --force`. Add `AUTH_URL`, `AUTH_TRUST_HOST=true`.
4. **Supabase on Vercel:** the direct `db.<ref>.supabase.co` host is IPv6-only and Vercel can't reach it. Use the **Transaction pooler** URI (`aws-<n>-<region>.pooler.supabase.com:6543`, user `postgres.<ref>`) as `DATABASE_URL`, with `?pgbouncer=true&connection_limit=1`. Ask the human for it via a secret prompt; never paste it in chat.
5. `vercel deploy --prod --yes`. The free `*.vercel.app` name may be taken; claim `ripple-cosmohacks.vercel.app` with `vercel domains add`.
6. Google sign-in: register `https://<domain>/api/auth/callback/google` in Google Cloud, keep the localhost one, add test users if the consent screen is in Testing. The demo login works without this.
7. Verify the live site with a headless Chrome (playwright-core + installed Chrome): sign in as the demo user by setting an `authjs.session-token` cookie (encode a JWT with `@remotion`/next-auth's `encode` and your `AUTH_SECRET`), load each page, assert no console errors and no horizontal overflow.

## 4. Design passes (how the look was built)

- Use the impeccable skill for craft, and run its slop detector: `.agents/skills/impeccable/scripts/impeccable detect --json src/app`. Fix every finding; it must return `[]`.
- The site went through three redesigns. What the human actually wanted by "interactive" was a live, generative, tactile object (their bar: a portfolio where 1,000 coin-flip dots sort into a bell curve), NOT scroll-fades, hover glows or sliders. The landing version is four three.js worlds: a walkable campus (home), a pin-up wall (board), a loan tower you descend (Borrow less), a dorm room (profile). Each falls back to a plain list when WebGL is off.
- The user's own CLAUDE.md design rules were applied: one custom brand palette (no default Tailwind color classes left), layered tinted shadows, base/raised/floating depth, grain on large color grounds, animate only transform and opacity (no `transition-all`), hover+focus+active on every clickable element.
- Verify every change in a real browser at 360/390/1280 with screenshots, and read each PNG back. Do at least two screenshot-and-fix rounds.
- Big design work was delegated to background `claude -p` runs with a written brief file, then the parent verified `tsc`/eslint/tests/build and the screenshots itself.

## 5. Devpost write-up and pen-diagram images

- Match the user's past Devpost voice: plain active sentences, real numbers everywhere, sections "what it is / why useful / how it fits the sponsor / how we built it / challenges / what we learned / what's next", honest about limits. Draft is in `docs/devpost.md` (do not auto-submit; the human pastes and submits).
- Images use the **pen-diagrams** skill (hand-drawn pen style). Copy `pen.py` into `docs/pictures/`, write `diagrams.py` with one function per picture, pull real numbers from the repo, run it, fix what the layout checker reports, and open every PNG to eyeball it. Colors have fixed jobs across the set.
- Devpost cover is a landscape (1280x800) still rendered from the Remotion project (see below), not a sketch.

## 6. The demo video (Remotion) — the important pipeline

The video lives in a SEPARATE folder (`C:\Users\foodf\ripple-video`) so it never touches the app build. It is an animated recreation, not a screen capture. Composition 1080x1920, 30fps.

This mirrors the method found in the user's `signos/video` project. Reuse it.

### 6a. Scaffold and scenes
- `npm create video@latest ripple-video -- --blank`, TypeScript.
- One component per scene in `src/scenes`, composed on a timeline in `Ripple.tsx` with `Sequence`s and wipes on the cuts. Brand via `@remotion/google-fonts` (Bricolage Grotesque display, Geist body) and a `theme.ts` palette. Captions in `src/captions` read the script lines. No division or sponsor name on screen (that's in the Devpost form); the script's intent is "a favor for a favor, not money."

### 6b. Voice cleanup — ClearVoice, via uv (THIS is the real noise suppression)
Do NOT use ffmpeg `afftdn`/`arnndn`; they leave static. Use the neural model the user used:
```
ffmpeg -y -i take.m4a -ac 1 -ar 48000 voice/take.wav
uv run --python 3.11 --with clearvoice --with soundfile --with numpy python voice/clean_chunks.py voice/take.wav voice/out/clean.wav
```
`clean_chunks.py` runs ClearVoice `MossFormer2_SE_48K` over 15s chunks with 0.5s cross-faded overlap (the 48k model truncates long clips if fed whole). First run downloads the model.

### 6c. Word-level alignment — faster-whisper, via uv (THIS is what makes lines match the screen)
Cutting on silences alone drifts. Transcribe the cleaned voice and match it against the script word-by-word:
```
uv run --python 3.11 --with faster-whisper --with numpy python voice/align.py voice/lines.json voice/out/clean.wav voice/out/aligned.json
```
`align.py` runs faster-whisper `medium.en` with `word_timestamps=True`, then one global `difflib.SequenceMatcher` between the flattened script words and the heard words, and reports each line's real start/end. `lines.json` is the 12 script lines as plain strings.

### 6d. Cut, place, caption
- Loudness-normalize the cleaned voice (`loudnorm=I=-18`), then cut one clip per line from the aligned `start-0.10` to `end+0.12`.
- Put each clip's start time, duration, and the scene/caption `from`..`to` on those aligned seconds (`src/vo.ts`, `Ripple.tsx` CUTS, `src/captions/script.ts`). A `VoiceoverTrack` plays each clip at its frame.
- Final mix around -15 LUFS (YouTube standard).

### 6e. Music — generated from code (original, no copyright), via uv
Adapt `sound/make.py` (from signos): Karplus-Strong/additive synthesis for marimba plucks, bell chords, bass, drums, with reverb, written as three layers (`soft`, `plucks`, `low`) exported to `.m4a`.
```
uv run --with numpy --with scipy python sound/make.py
```
`MusicTrack.tsx` plays the three layers and DUCKS them under the voice: volume is a function of the gap to the nearest voice cue (loud in gaps, ~0.12 while talking), times a shell envelope that fades in/out, with `low` (bass+drums) entering only at the "Borrow less" scene. This is the key to music that sits under narration instead of fighting it.

### 6f. Render and verify
- `npx remotion render Ripple out/ripple-final.mp4 --concurrency=4`.
- Render a few stills at scene-start frames and read them back to confirm each caption matches its screen. Check `ffmpeg -i out.mp4 -af ebur128 -f null -` for loudness.
- The human records the voiceover as one take and sends the file; the agent does cleanup, alignment, cutting, music and render. Do not claim a video exists until it's rendered.

## 7. Working style that made this go

- After every code change, run the four checks and report real output. Green regression tests are not coverage; assert the actual expected values.
- Strip UTF-8 BOMs from any file written on Windows before committing.
- Verify UI in a real browser and read the screenshots; never trust that an edit looks right.
- Delegate large, independent work to background agents with a written brief; the parent verifies.
- Keep scratch files and big media out of git (`.git/info/exclude`: `scratch/`, `temporary screenshots/`, `.impeccable/`, the video folder).
- When the human redirects ("the board is wrong", "lines are off", "music is bad"), treat it as the spec and redo from their definition, not a patch.

## 8. File map of the deliverables

- App: the `ripple` repo (`master`), deployed on Vercel.
- `docs/demo-script.md` — the two-column voiceover script, shot list, per-criterion notes.
- `docs/devpost.md` — paste-ready Devpost copy.
- `docs/pictures/` — pen-diagram images + `devpost-cover.png`.
- `docs/BUILD-PLAYBOOK.md` — this file.
- `ripple-video/` (separate) — the Remotion project: `voice/` (clean + align scripts), `sound/make.py`, `src/scenes`, `src/vo.ts`, `src/MusicTrack.tsx`, `out/ripple-final.mp4`.

## 9. Tools used

git, gh, node/npm, Vercel CLI, Prisma, Supabase pooler, Playwright (via playwright-core + installed Chrome), Python 3.12 + `uv`, ffmpeg/ffprobe, ClearVoice (MossFormer2_SE_48K), faster-whisper (medium.en), Remotion, the impeccable and pen-diagrams skills.
