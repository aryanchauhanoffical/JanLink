# Submission pack

Everything the Project Submission form asks for. Form closes **10:00 PM IST, 29 August 2026**, no grace
period.

---

## 1. Project summary (233 words, under the 250 limit)

> **JanLink: civic complaints with a name attached**
>
> A resident sees garbage on an open plot or a drain overflowing across the road. Today, getting it
> fixed means knowing which portal to use, guessing which municipal department owns it, and then
> accepting whatever closure they are given. On CPGRAMS a grievance can be marked "disposed" with a
> one-line remark and no evidence, and the person who reported it has no standing to disagree.
>
> JanLink removes the guessing and removes the unilateral closure.
>
> You photograph the problem and describe it in one sentence, in Hindi, English or a mix. An OpenAI
> model reads the photo and the text, names the problem, routes it to the department that owns it, and
> attaches that department's service window. You are never shown a department dropdown.
>
> The window then runs as a public countdown. If nobody acts, the complaint escalates on its own:
> zonal officer, commissioner's cell, MLA constituency office, permanent public record. No escalation
> form to discover.
>
> Closure is a claim, not a verdict. The field team must photograph the fix from the same spot, and
> nothing counts as resolved until you accept that photograph. Reject it and the complaint escalates
> without the clock restarting.
>
> It accumulates into a ward report card: how much a constituency actually fixed, beside the
> representative answerable for it. You can name the Prime Minister. You cannot name them.

**Alternate 148-word version** if a shorter field is offered:

> On CPGRAMS a grievance can be closed with a one-line remark and no proof, and the citizen cannot
> disagree. JanLink fixes that. Photograph the problem, describe it in one sentence in any language,
> and an OpenAI model routes it to the right municipal department with that department's service
> window attached. No department dropdown. The window runs as a public countdown and escalates on its
> own through zonal officer, commissioner and MLA office. Closure requires a photograph from the same
> spot, and nothing counts as resolved until the person who reported it accepts that photo. Reject it
> and it escalates without the clock restarting. Every complaint accumulates into a ward report card
> showing what a constituency actually fixed, next to the representative answerable for it. All
> complaint data is synthetic and every representative and party is fictional; the app states exactly
> what is real and what is mocked.

---

## 2. Live public link

Deploy first, then paste the production URL here:

```
https://__________.vercel.app
```

**Checks before you paste it:**

- [ ] Opens in a private/incognito window with no access request
- [ ] `OPENAI_API_KEY` is set in Vercel so triage shows "Read by an OpenAI model", not the fallback
- [ ] `/report`, `/track/seed-3`, `/officer`, `/scorecard`, `/honesty`, `/scope` all load
- [ ] Works on a phone

**Mock login credentials to include on the form:**

> No account or password is needed. Open `/report` and tap "Continue as a resident of Ayodhya Nagar".
> Identity verification is deliberately out of scope and is disclosed on the /honesty page.

---

## 3. Two-minute video script

Record on a phone-shaped browser window. Total 120 seconds, hard cap.

### Minute one: the citizen (0:00 to 1:00)

| Time | On screen | Say |
|---|---|---|
| 0:00 | Landing hero | "Somebody is answerable for your street. Most of us have never seen their face. That is the problem this fixes." |
| 0:10 | `/report`, tap continue, pick the overflowing-bin sample | "I photograph the problem. That is the whole complaint." |
| 0:20 | Type the Hinglish description | "I describe it in my own words. Hinglish is fine. Notice there is no department to choose. That step is where most complaints die." |
| 0:33 | Confirm screen | "An OpenAI model read the photo, routed it to Solid Waste Management, attached their 12-hour window, and flagged it as a hazard because I mentioned a school." |
| 0:45 | File it, land on tracking | "The clock is public. If nobody acts it escalates on its own, all the way to the MLA. I do not have to chase anyone." |
| 0:52 | Open `/track/seed-3`, reject the closure | "Here the department says it is fixed. Their photo is a different corner. I reject it, and it escalates without the clock restarting. On CPGRAMS this complaint would already be counted as a success." |

### Minute two: how and why (1:00 to 2:00)

| Time | On screen | Say |
|---|---|---|
| 1:00 | `/officer`, try to close without a photo | "The officer cannot close anything without photographing the fix. That constraint is the product." |
| 1:12 | `/scorecard` | "And it adds up. Narela: 114 complaints, 41% actually fixed, 13 closed without being fixed. Grade D, next to the person the ward elected." |
| 1:28 | Scroll the representative card | "Every party and politician here is invented. We were not willing to put a real face next to a grade we made up." |
| 1:38 | `/honesty` | "This page lists exactly what works and what is mocked. The triage, the clock, the escalation and the proof constraint are real. Every complaint is synthetic." |
| 1:48 | `/scope` | "And this is what we could not honestly build in a day: Aadhaar verification needs a licensed AUA, and integration needs the corporation. We wrote down how, instead of faking it." |
| 1:56 | Landing | "JanLink. The complaint carries a name." |

---

## 4. Judging criteria, and where each is answered

| Criterion | Where |
|---|---|
| **Problem** Real and important? | Landing sections 2 and 3 name CPGRAMS and Swachhata and say what specifically fails after the ticket is filed. |
| **Working build** Does the journey work? | File, triage, track, escalate, reject a closure, close as an officer, read the report card. All of it runs. |
| **Usability** Simpler and more accessible? | No department dropdown. 48px touch targets. Bottom tab bar. Dictation that works on every browser, not just Chrome. Hindi across the citizen journey. Countdown instead of a due date. A complaint filed by mistake can be withdrawn. Works with no model key and no network. |
| **Product thinking** Thoughtful choices? | Closure as a claim rather than a verdict. Rejection that does not restart the clock. Withdrawal that is recorded rather than a delete, and blocked once a fix is claimed. Report card sorted worst-first. Fictional politicians, with the reasoning written down. |
| **End-to-end thinking** Beyond the interface? | Escalation ladder mapped to real municipal hierarchy. `/officer` and `/mla` show both institutional sides. `/scope` covers identity, ULB integration, ward shapefiles, abuse, DPDP retention. |
| **Honesty** Limitations disclosed? | A first-visit dialogue stating the city, that every complaint is demonstration data, and that the politicians are invented. `/honesty` linked from a banner in the header of every screen, plus inline "Mocked" tags at each simulated step. |

---

## 5. Other form fields

- **City / state / region.** If the field asks about *scale or where the solution applies*, answer
  **Pan India**, because nothing in the mechanism is state-specific: every urban local body in the country
  has wards, departments, citizen charters and one MLA per constituency. If it asks where the
  *pilot or demo* is set, answer **Bhopal, Madhya Pradesh**. If there is only one field, choose
  **Pan India** and name Bhopal as the pilot city in the description: a pan-India claim backed by a
  working city-level demo reads stronger than a single-city claim. Swapping cities is a data file,
  not a rewrite. The geography lives in `src/lib/geo.ts`.
- **Partner's registered email:** fill in if entering as a pair, otherwise leave blank.
- **Use the same email address at every step.** It is how entries are tracked and it cannot be moved
  later.
- Resubmitting replaces the previous entry; the latest response for the team is the one used.

---

## 6. Codex requirement

The brief asks that the prototype be built with Codex or powered by an OpenAI model, and that this be
a meaningful part of the build rather than something added for the submission.

The **powered by an OpenAI model** half is genuinely load-bearing here, in two places.

`src/app/api/triage/route.ts` calls OpenAI Chat Completions with a strict JSON schema and a vision
input. It does the one job that makes the product simpler than what it replaces: removing the
department dropdown from the citizen's path. Take the model out and the central usability claim
collapses back to a form.

`src/app/api/transcribe/route.ts` uses an OpenAI transcription model so that dictation works on
browsers with no speech recognition of their own: Firefox, and the cut-down browsers on cheap
Android handsets, which is the phone this is built for. Where the browser can transcribe on-device
it does, for free and without the audio leaving the phone; the model is the fallback that stops
"your browser cannot do it" from being the answer.

Be accurate on the form about which tools you used to write the code. Do not claim Codex authorship
you cannot stand behind; the honesty criterion is scored, and it applies to the submission form as
much as to the product.
