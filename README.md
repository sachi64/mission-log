# Mission Log — reward-driven timetable tracker

A Next.js + Supabase app: build an "ideal" daily timetable, log what you
actually did each day, and get RL-style XP/streaks/levels plus personalized,
interest-themed reward messages (with a fun fact) when you hit your targets.

## 1. Set up Supabase (5 min)

1. Create a free project at https://supabase.com
2. In the Supabase dashboard, go to **SQL Editor > New query**, paste the
   entire contents of `supabase/schema.sql`, and run it. This creates all
   tables, row-level security policies, and the auto-profile trigger.
3. Go to **Authentication > Providers** and make sure **Email** is enabled.
   By default this app uses passwordless magic-link sign-in — no extra
   config needed, it works out of the box.
4. Go to **Project Settings > API** and copy:
   - Project URL
   - anon public key

## 2. Configure the app

```bash
cp .env.local.example .env.local
```

Paste your Project URL and anon key into `.env.local`.

## 3. Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000 — you'll be sent to sign in (magic link email),
then straight into onboarding.

## How it works

- **Onboarding** (`/onboarding`): pick reward themes (space, movies, books,
  politics, etc.), tell it your wake/sleep time and the activities you want
  in your day → it drafts a starter "ideal timetable" you can edit.
- **Ideal timetable** (`/timetable`): the template you're aiming for. Fully
  editable anytime.
- **Today's log** (`/log`): log blocks of what you actually did. Hit
  "Finish today & claim reward" to compute your match % against the ideal
  timetable, earn XP (never negative — a bad day just earns less), and see
  a reward themed to one of your interests, tiered by your current level.
- **Dashboard** (`/dashboard`): level, total XP, streak, last 14 days, and
  recent rewards.

## Where to extend next

- `lib/rewards-data.ts` — currently a hand-written pool of reward messages
  per interest/tier. Swap `pickReward()` for a live call to the Claude API
  (or any LLM) to generate fresh messages instead of picking from the pool.
- `lib/xp.ts` — the whole XP/leveling/streak formula lives here in one
  place if you want to tune the curve.
- `lib/timetable-generator.ts` — the boilerplate-timetable heuristic used
  during onboarding.
- Deploy for free on **Vercel** (connect this repo, add the two env vars
  in Project Settings > Environment Variables, done).
