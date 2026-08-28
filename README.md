# JanLink

**One photo. The right department. A clock everyone can see.**

A prototype for the [Build What Moves India](https://buildwhatmovesindia.com/brief) brief.

---

## The problem

A resident sees garbage on an open plot, a pothole, or a drain overflowing across the road. To get it
fixed today they have to:

1. **Know which portal to use.** Swachhata for sanitation, CPGRAMS for a formal grievance, or the
   municipal corporation's own site. Each has its own account.
2. **Translate their problem into the municipality's filing system.** Which department owns it, which
   category code applies. Guess wrong and the complaint is transferred until it quietly expires.
3. **Accept whatever closure they are given.** A grievance can be marked *disposed* with a one-line
   remark and no evidence, and the person who reported it has no standing to disagree. The dashboard
   counts it as a success either way.
4. **Never see it add up to anything.** Ten thousand complaints in a constituency produce ten thousand
   tickets and no public fact anyone can carry into an election.

The apps already exist. That is not the problem. What is missing sits after the ticket goes in.

## What JanLink changes

| | |
|---|---|
| **No department dropdown** | An OpenAI model reads the photograph and one sentence in any language, names the problem, picks the municipal department that owns it, and attaches that department's service window. The resident confirms one screen. |
| **A public clock** | The window is visible on the complaint, the ward feed and the officer's queue at the same time, as a countdown rather than a due date. |
| **Closure needs proof, and consent** | The field team closes with a photograph from the same spot. Nothing counts as resolved until the person who reported it accepts that photograph. Reject it and the complaint escalates immediately, without the clock restarting. |
| **Silence escalates on its own** | Ward officer, zonal officer, commissioner's grievance cell, MLA constituency office, permanent public record. Every rung is a timer, and the whole ladder is printed on the complaint from the minute it is filed. |
| **A complaint can be taken back, but not erased** | Filed the wrong thing? Withdraw it: it leaves the feed and stops counting. The withdrawal and its reason stay on the record, and withdrawing is blocked the moment a fix is claimed, because otherwise "please just withdraw it" becomes the way out of a false closure. |
| **It adds up to a report card** | One page per constituency saying how much of what people reported was actually put right, next to the face and ballot symbol of the person the ward elected. |

The last row is the point. A resident can name the Prime Minister and cannot name the person answerable
for whether their street gets swept. JanLink puts that person on the complaint.

---

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
```

### Environment

Copy `.env.example` to `.env.local` and add an OpenAI key:

```bash
OPENAI_API_KEY=sk-...
# OPENAI_MODEL=gpt-4o-mini   # optional, this is the default
```

Create a key at <https://platform.openai.com/api-keys>. Before topping up, check the dashboard for
trial credit, and look at **Settings > Data controls**: opting in to share API traffic with OpenAI
grants a daily complimentary token allowance. Read what that means first, though every prompt this app
sends is synthetic demo content.

The model must be **vision capable**, because triage reads the photograph rather than only the text.

> Do not point this at Gemini, Grok, Cloudflare or NVIDIA. The code would run, but the hackathon brief
> requires the prototype to be powered by an OpenAI model, and a different vendor fails that
> requirement.
>
> GitHub Models used to be the free route to a genuine OpenAI model. It was **fully retired on 30 July
> 2026** and its endpoint now returns a misleading "temporarily unavailable" error rather than a clear
> one. Do not spend time on it.

Triage calls **Chat Completions** rather than the Responses API, so `OPENAI_BASE_URL` can point at any
OpenAI-compatible gateway if you later find a better route. Strict JSON schema is attempted first and
falls back to plain JSON mode for gateways that do not support it.

### Spend guard

A public demo link should not be able to empty a prepaid account, so model calls are rationed:
**150 per UTC day** overall and **12 per visitor per hour**. Both are configurable via
`TRIAGE_DAILY_LIMIT` and `TRIAGE_BURST_LIMIT`.

When a limit is reached the request does not fail. It falls back to the on-device classifier and the
response says why, so the journey stays intact.

```bash
curl https://your-deployment/api/budget
# {"day":"2026-08-29","dailyLimit":150,"used":7,"remaining":143, ...}
```

The counter lives in memory, so on a serverless host each warm instance keeps its own tally and the
true ceiling is a multiple of the limit. It is a sane guard, not a guarantee. For a hard cap, set a
monthly spend limit on the OpenAI dashboard under **Settings > Organization > Limits**.

### Dictation

Typing a paragraph in Devanagari on a cheap phone keyboard is a barrier that has nothing to do with
the complaint, so the description field has a microphone. It takes the free route wherever it exists:

| | |
|---|---|
| **Chrome, Edge, recent Safari** | The browser's own speech recognition. Instant, costs nothing, and the audio never leaves the phone. |
| **Firefox, cut-down Android browsers** | No speech recognition exists, so the page records a clip and posts it to `/api/transcribe`, which uses `gpt-4o-mini-transcribe`. Held in memory for one request, never written to disk. |

The UI says which of the two is running, because they are not the same promise. Transcription calls
come out of the same daily ration as triage, and the recorder stops itself after 60 seconds so a
forgotten open microphone cannot run up either a bill or a privacy problem.

Set `OPENAI_TRANSCRIBE_MODEL` to override the model. Where no key is configured the microphone is
hidden rather than shown broken.

### When the model is unavailable

A prepaid balance can empty mid-review, so failure messages distinguish four cases rather than
saying "something went wrong":

| Failure | What the visitor is told |
|---|---|
| `no-credit` | The credit has run out and the AI step is off. No retry suggested, because none would work. |
| `bad-key` | The deployment is misconfigured. Stated as our problem, not theirs. |
| `rate-limited` | Transient. Wait a minute. |
| `too-large` | Smaller photo or shorter recording. |
| `unreachable` | Network. Retryable. |

Triage always still returns a routed complaint via the on-device classifier, so the citizen journey
never dead-ends. Dictation has nowhere to fall back to, so it says to type instead.

**Without any key the app still works.** Triage falls back to an on-device keyword classifier that
handles Hindi and Hinglish, and the UI states plainly which engine produced the answer. That fallback
is a real feature, not a stub: a resident on two bars of signal has to be able to file a complaint.

### Checks

```bash
npm run build          # type check + production build
npx eslint src         # lint
```

Both pass clean.

---

## Walking the demo in 90 seconds

1. **`/report`** Tap *Continue as a resident of Ayodhya Nagar*. On a laptop, pick one of the sample
   photos. Type a description in Hinglish, for example
   `Sabzi mandi ke gate ke paas kachra peti teen din se nahi uthai gayi, school ke bacche wahin se guzarte hain`.
2. **Confirm screen** Note that no department was ever requested. The model routed it to Solid Waste
   Management, attached a 12 hour window, and flagged it as a hazard because of the school.
3. **`/track/[id]`** The clock is running, the escalation ladder is visible, and the MLA who is
   answerable is named at the bottom.
4. **`/track/seed-3`** A complaint the department claims is fixed. Compare the two photographs and
   press **No, it is not fixed**. It escalates without the clock restarting.
5. **`/officer`** Try to close a complaint without attaching a photograph. You cannot.
6. **Back on your own complaint** Scroll to the bottom and withdraw it. Then look at `/track/seed-3`,
   which the department claims is fixed: there is no withdraw button there, and the page says why.
7. **`/scorecard`** The payoff: Narela, 41% confirmed fixed, grade D, next to the representative.

Switch to **हिन्दी** in the header at any point. The citizen journey is translated.

---

## What is real and what is not

The deployed app carries this in full at **`/honesty`**, linked from the header of every screen. In short:

**Real:** the model triage and its offline fallback, the SLA clock, automatic escalation, the
proof-of-closure constraint, the citizen's right to reject a closure, and all report-card arithmetic.

**Mocked:** every complaint (about 540 synthetic records from a fixed seed, plus 24 written by hand),
identity and OTP, GPS and ward boundaries, and storage (everything lives in your browser). Service
windows follow the shape of municipal citizen charters rather than quoting any one city's.

**Fictional on purpose:** every representative, party and ballot symbol. Attaching a synthetic record
of failure to a real politician's name and face would be a smear rather than a demo, so the parties are
invented and their symbols drawn rather than borrowed. The geography is real: Bhopal's seven assembly
constituencies and its locality names.

**Not touched:** no live government system was accessed or tested, no private API called, no personal
data scraped, and no real Aadhaar number, PAN, OTP or payment detail appears anywhere, including in
test data.

`/scope` sets out what a real deployment would still need: Aadhaar or DigiLocker verification through a
licensed AUA, integration with the ULB's own grievance queue, real ward-boundary lookup, SMS and
WhatsApp, duplicate clustering and closure-photo verification, DPDP-compliant retention, and the
harder question of whether a public grade next to an elected representative should be frozen during an
election period.

---

## Architecture

Next.js 16 (App Router, Turbopack), TypeScript, Tailwind v4. No database: the seeded history is
regenerated against the current clock on every load so the SLA timers stay live however long after
deployment somebody opens the link, and anything the visitor does is kept as an overlay in
`localStorage` and replayed on top.

```
src/
  app/
    api/triage/       OpenAI Chat Completions, strict JSON schema, plus on-device fallback
    api/transcribe/   dictation for browsers without speech recognition
    api/budget/       what is left of today's model ration
    report/           the three-step filing flow
    track/[id]/       the clock, the ladder, the closure review
    feed/             ward feed
    scorecard/        the report card
    officer/ mla/     the two institutional views
    honesty/ scope/   disclosure
  lib/
    catalog.ts        12 complaint types, 9 departments, service windows, escalation ladder
    sla.ts            the clock, pure and time-injectable
    store.tsx         useSyncExternalStore, seed + overlay merge
    seed.ts           24 hand-written complaints carrying the four outcomes
    backfill.ts       ~540 deterministic historical records
    triage.ts         the on-device classifier
    withdraw.ts       who may take a complaint back, and why it is not a delete
    modelErrors.ts    turning a model failure into a sentence worth reading
    photos.ts         generated, with Wikimedia attribution
```

Evidence photographs are freely licensed Wikimedia Commons images, credited in full at `/honesty`.
Portraits are generated DiceBear illustrations (CC0) vendored into `public/reps/`, not photographs of
anyone.

---

## Deploying

```bash
npx vercel            # preview
npx vercel --prod     # production
```

Set `OPENAI_API_KEY` in the Vercel project's environment variables. Nothing else is required: there is no database to provision and
image optimisation is deliberately off so no quota can run out mid-review.

After deploying, open the live URL and file one complaint. If the confirm screen says **"Read by an
OpenAI model"** the key is working. If it says **"Matched on your device"**, the key is missing or was
rejected and the app quietly fell back.
