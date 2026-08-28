"use client";

import { useCallback, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { CATEGORY_BY_ID, ESCALATION_LADDER } from "./catalog";
import { CONSTITUENCY_BY_ID, WARD_BY_ID } from "./geo";
import type { Lang } from "./i18n";
import { buildBackfillIssues } from "./backfill";
import { buildSeedIssues } from "./seed";
import { addHours, readSla } from "./sla";
import { REASON_BY_ID } from "./withdraw";
import type { Citizen, EscalationLevel, Issue, TimelineEvent } from "./types";

const STORAGE_KEY = "janlink.v1";

/**
 * Persistence model.
 *
 * Seeded complaints are rebuilt against the current clock on every load, so the
 * SLA timers stay live however long after this was deployed a reviewer opens
 * it. Anything the reviewer does is kept separately as an overlay and replayed
 * on top. The alternative, freezing the whole list into localStorage on first
 * visit, makes every timer look breached a week later.
 *
 * This is a module-level store read through `useSyncExternalStore` rather than
 * component state hydrated in an effect. Deriving ~540 complaints twice on
 * mount, once for the server-shaped render and again for the localStorage
 * render, is a real cost on the cheap phone this is built for.
 */
interface Overlay {
  upvoted?: boolean;
  status?: Issue["status"];
  escalation?: EscalationLevel;
  proofPhoto?: string;
  extraTimeline?: TimelineEvent[];
}

interface Persisted {
  session: Citizen | null;
  lang: Lang;
  created: Issue[];
  overlays: Record<string, Overlay>;
}

const EMPTY: Persisted = { session: null, lang: "en", created: [], overlays: {} };

export interface Snapshot {
  ready: boolean;
  session: Citizen | null;
  lang: Lang;
  issues: Issue[];
}

/* -------------------------------------------------------------- the store */

let state: Persisted = EMPTY;
let hydrated = false;
let snapshot: Snapshot = { ready: false, session: null, lang: "en", issues: [] };
const listeners = new Set<() => void>();
let ticker: number | null = null;

/** The server and the first client paint must agree, so both start empty. */
const SERVER_SNAPSHOT: Snapshot = snapshot;

function loadFromDisk(): Persisted {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return { ...EMPTY, ...(JSON.parse(raw) as Persisted) };
  } catch {
    return EMPTY;
  }
}

function saveToDisk(next: Persisted) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private browsing, quota, or a locked-down webview. The app still works
    // for this session, it just will not remember.
  }
}

/**
 * Applies elapsed time to a complaint: an untouched complaint whose window has
 * passed climbs the ladder on its own. This is the behaviour the product
 * promises on the tracking page, so it has to be true in the demo too.
 */
function applyClock(issue: Issue, now: Date): Issue {
  // Nothing escalates once it is closed, and a withdrawn complaint is closed:
  // the department stopped owing anyone time the moment it was taken back.
  if (issue.status === "resolved" || issue.status === "withdrawn") return issue;
  const sla = CATEGORY_BY_ID[issue.category].slaHours;
  const reading = readSla(issue, now);
  if (reading.dueEscalation <= issue.escalation) return issue;

  const added: TimelineEvent[] = [];
  for (const rung of ESCALATION_LADDER) {
    if (rung.level > issue.escalation && rung.level <= reading.dueEscalation) {
      added.push({
        at: addHours(issue.filedAt, rung.atSlaMultiple * sla),
        kind: "escalated",
        actor: "JanLink",
        actorRole: "system",
        note: `Escalated automatically to the ${rung.to.toLowerCase()}.`,
      });
    }
  }

  return {
    ...issue,
    escalation: reading.dueEscalation,
    // A claimed closure awaiting the citizen, or one they already rejected,
    // keeps its own status. The ladder still climbs underneath it.
    status:
      issue.status === "resolved-claimed" || issue.status === "rejected-reopened"
        ? issue.status
        : "escalated",
    timeline: [...issue.timeline, ...added].sort(
      (a, b) => +new Date(a.at) - +new Date(b.at),
    ),
  };
}

function merge(issue: Issue, overlay: Overlay | undefined, now: Date): Issue {
  let out = issue;
  if (overlay) {
    out = {
      ...out,
      status: overlay.status ?? out.status,
      escalation: overlay.escalation ?? out.escalation,
      proofPhoto: overlay.proofPhoto ?? out.proofPhoto,
      upvotes: out.upvotes + (overlay.upvoted ? 1 : 0),
      upvotedByYou: overlay.upvoted,
      timeline: overlay.extraTimeline
        ? [...out.timeline, ...overlay.extraTimeline].sort(
            (a, b) => +new Date(a.at) - +new Date(b.at),
          )
        : out.timeline,
    };
  }
  return applyClock(out, now);
}

function rebuildSnapshot() {
  const now = new Date();
  const seeded = buildSeedIssues(now).map((i) => merge(i, state.overlays[i.id], now));
  const history = buildBackfillIssues(now).map((i) => merge(i, state.overlays[i.id], now));
  const created = state.created.map((i) => merge(i, state.overlays[i.id], now));

  snapshot = {
    ready: hydrated,
    session: state.session,
    lang: state.lang,
    issues: [...created, ...seeded, ...history].sort(
      (a, b) => +new Date(b.filedAt) - +new Date(a.filedAt),
    ),
  };
}

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  // First subscriber hydrates from disk and starts the clock. Doing it here
  // rather than in an effect keeps the very first render correct.
  if (!hydrated) {
    state = loadFromDisk();
    hydrated = true;
    rebuildSnapshot();
  }

  listeners.add(listener);

  if (ticker === null) {
    ticker = window.setInterval(() => {
      rebuildSnapshot();
      emit();
    }, 30_000);
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && ticker !== null) {
      window.clearInterval(ticker);
      ticker = null;
    }
  };
}

function getSnapshot(): Snapshot {
  return snapshot;
}

function getServerSnapshot(): Snapshot {
  return SERVER_SNAPSHOT;
}

function update(fn: (prev: Persisted) => Persisted) {
  state = fn(state);
  saveToDisk(state);
  rebuildSnapshot();
  emit();
}

function patchOverlay(id: string, patch: (o: Overlay) => Overlay) {
  update((prev) => ({
    ...prev,
    overlays: { ...prev.overlays, [id]: patch(prev.overlays[id] ?? {}) },
  }));
}

/* ------------------------------------------------------------------ hooks */

export interface StoreValue extends Snapshot {
  setLang: (l: Lang) => void;
  signIn: (c: Citizen) => void;
  signOut: () => void;
  addIssue: (i: Issue) => void;
  toggleUpvote: (id: string) => void;
  acceptClosure: (id: string) => void;
  rejectClosure: (id: string, reason: string) => void;
  withdrawIssue: (id: string, reasonId: string, note?: string) => void;
  restoreIssue: (id: string) => void;
  officerClaimClosure: (id: string, proofPhoto: string, note: string) => void;
  officerStart: (id: string) => void;
  resetDemo: () => void;
  byId: (id: string) => Issue | undefined;
}

/**
 * Kept as a component so the tree can still be wrapped in it, and so a future
 * server-driven version has an obvious seam. It holds no state of its own.
 */
export function StoreProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useStore(): StoreValue {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const byId = useCallback(
    (id: string) => snap.issues.find((i) => i.id === id),
    [snap.issues],
  );

  return useMemo(
    () => ({
      ...snap,
      byId,

      setLang: (lang) => update((p) => ({ ...p, lang })),
      signIn: (session) => update((p) => ({ ...p, session })),
      signOut: () => update((p) => ({ ...p, session: null })),
      addIssue: (issue) => update((p) => ({ ...p, created: [issue, ...p.created] })),
      toggleUpvote: (id) => patchOverlay(id, (o) => ({ ...o, upvoted: !o.upvoted })),

      acceptClosure: (id) =>
        patchOverlay(id, (o) => ({
          ...o,
          status: "resolved",
          extraTimeline: [
            ...(o.extraTimeline ?? []),
            {
              at: new Date().toISOString(),
              kind: "citizen-accepted",
              actor: state.session?.name ?? "You",
              actorRole: "citizen",
              note: "Confirmed fixed. The complaint closes only on this line.",
            },
          ],
        })),

      rejectClosure: (id, reason) =>
        patchOverlay(id, (o) => ({
          ...o,
          status: "escalated",
          escalation: 2,
          extraTimeline: [
            ...(o.extraTimeline ?? []),
            {
              at: new Date().toISOString(),
              kind: "citizen-rejected",
              actor: state.session?.name ?? "You",
              actorRole: "citizen",
              note: reason,
            },
            {
              at: new Date(Date.now() + 1000).toISOString(),
              kind: "escalated",
              actor: "JanLink",
              actorRole: "system",
              note: "A rejected closure escalates immediately. It does not restart the clock.",
            },
          ],
        })),

      // Taking a complaint back. Not a delete: the timeline keeps the fact and
      // the reason, so a withdrawal can never be a quiet way to make an
      // inconvenient record vanish. See lib/withdraw.ts.
      withdrawIssue: (id, reasonId, note) =>
        patchOverlay(id, (o) => ({
          ...o,
          status: "withdrawn",
          extraTimeline: [
            ...(o.extraTimeline ?? []),
            {
              at: new Date().toISOString(),
              kind: "withdrawn",
              actor: state.session?.name ?? "You",
              actorRole: "citizen",
              note:
                (REASON_BY_ID[reasonId]?.label ?? "Withdrawn") +
                (note?.trim() ? `: ${note.trim()}` : ""),
            },
          ],
        })),

      // Undoing the undo. Deliberately available, because withdrawing the wrong
      // complaint is exactly the kind of mistake this feature exists to fix.
      // The clock is not reset: elapsed time still counts from when it was
      // filed, so a withdraw-and-restore cycle cannot be used to buy a
      // department a fresh deadline.
      restoreIssue: (id) =>
        patchOverlay(id, (o) => ({
          ...o,
          status: undefined,
          extraTimeline: [
            ...(o.extraTimeline ?? []),
            {
              at: new Date().toISOString(),
              kind: "restored",
              actor: state.session?.name ?? "You",
              actorRole: "citizen",
              note: "Put back. The original deadline still applies.",
            },
          ],
        })),

      officerStart: (id) =>
        patchOverlay(id, (o) => ({
          ...o,
          status: "in-progress",
          extraTimeline: [
            ...(o.extraTimeline ?? []),
            {
              at: new Date().toISOString(),
              kind: "started",
              actor: "Ward field team",
              actorRole: "officer",
              note: "Work started.",
            },
          ],
        })),

      officerClaimClosure: (id, proofPhoto, note) =>
        patchOverlay(id, (o) => ({
          ...o,
          status: "resolved-claimed",
          proofPhoto,
          extraTimeline: [
            ...(o.extraTimeline ?? []),
            {
              at: new Date().toISOString(),
              kind: "closure-claimed",
              actor: "Ward field team",
              actorRole: "officer",
              note,
              photo: proofPhoto,
            },
          ],
        })),

      resetDemo: () => {
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore
        }
        update(() => EMPTY);
      },
    }),
    [snap, byId],
  );
}

export function useIssuesInWard(wardId: string | undefined) {
  const { issues } = useStore();
  return useMemo(
    () => (wardId ? issues.filter((i) => i.wardId === wardId) : issues),
    [issues, wardId],
  );
}

export function useIssuesInConstituency(constituencyId: string | undefined) {
  const { issues } = useStore();
  return useMemo(
    () => (constituencyId ? issues.filter((i) => i.constituencyId === constituencyId) : issues),
    [issues, constituencyId],
  );
}

export function sessionLabels(session: Citizen | null) {
  if (!session) return null;
  const ward = WARD_BY_ID[session.wardId];
  const constituency = CONSTITUENCY_BY_ID[session.constituencyId];
  return { ward, constituency };
}
