/**
 * A spend guard for the model, so a hackathon demo cannot quietly empty a
 * prepaid account.
 *
 * Two limits, doing different jobs:
 *
 *   DAILY   a ceiling on model calls per UTC day across all visitors.
 *   BURST   a ceiling per visitor per hour, so one person cannot spend the
 *           whole day's allowance in a minute.
 *
 * When either is hit, triage does not fail. It falls back to the on-device
 * classifier that already exists for the no-key case, and says so. The citizen
 * journey never breaks because of a budget.
 *
 * HONEST LIMITATION
 * -----------------
 * This counter lives in memory. On a serverless host each instance keeps its
 * own tally, so with several warm instances the real ceiling is a multiple of
 * DAILY rather than DAILY exactly. It is a sane guard, not a guarantee. The
 * only hard guarantee is a spend limit set on the OpenAI dashboard, and the
 * README says so.
 */

const DAILY_LIMIT = Number(process.env.TRIAGE_DAILY_LIMIT ?? 150);
const BURST_LIMIT = Number(process.env.TRIAGE_BURST_LIMIT ?? 12);
const BURST_WINDOW_MS = 60 * 60 * 1000;

let day = utcDay();
let usedToday = 0;

const burst = new Map<string, { count: number; resetAt: number }>();

function utcDay(): string {
  return new Date().toISOString().slice(0, 10);
}

function rollOverIfNeeded() {
  const today = utcDay();
  if (today !== day) {
    day = today;
    usedToday = 0;
    burst.clear();
  }
}

/** Drops expired burst entries so the map cannot grow without bound. */
function sweep(now: number) {
  if (burst.size < 500) return;
  for (const [key, entry] of burst) {
    if (entry.resetAt <= now) burst.delete(key);
  }
}

export interface BudgetDecision {
  allowed: boolean;
  reason?: "daily" | "burst";
  limit: number;
  used: number;
  remaining: number;
}

/**
 * Asks whether one model call may proceed, and counts it if so. Call this
 * immediately before the request, never after: counting on success only would
 * let a stream of failures run up a bill.
 */
export function requestModelCall(visitorKey: string): BudgetDecision {
  rollOverIfNeeded();
  const now = Date.now();
  sweep(now);

  const snapshot = () => ({
    limit: DAILY_LIMIT,
    used: usedToday,
    remaining: Math.max(0, DAILY_LIMIT - usedToday),
  });

  if (usedToday >= DAILY_LIMIT) {
    return { allowed: false, reason: "daily", ...snapshot() };
  }

  const entry = burst.get(visitorKey);
  if (entry && entry.resetAt > now) {
    if (entry.count >= BURST_LIMIT) {
      return { allowed: false, reason: "burst", ...snapshot() };
    }
    entry.count += 1;
  } else {
    burst.set(visitorKey, { count: 1, resetAt: now + BURST_WINDOW_MS });
  }

  usedToday += 1;
  return { allowed: true, ...snapshot() };
}

/** Read-only view, for the status endpoint. */
export function budgetStatus() {
  rollOverIfNeeded();
  return {
    day,
    dailyLimit: DAILY_LIMIT,
    used: usedToday,
    remaining: Math.max(0, DAILY_LIMIT - usedToday),
    burstLimitPerHour: BURST_LIMIT,
    note: "Counted in memory per server instance. Set a spend limit on the OpenAI dashboard for a hard guarantee.",
  };
}
