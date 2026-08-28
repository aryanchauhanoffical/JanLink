import { CATEGORY_BY_ID, ESCALATION_LADDER } from "./catalog";
import type { EscalationLevel, Issue, IssueStatus } from "./types";

export const HOUR = 3600_000;

export function hoursBetween(a: string | Date, b: string | Date): number {
  return (new Date(b).getTime() - new Date(a).getTime()) / HOUR;
}

export function addHours(iso: string, hours: number): string {
  return new Date(new Date(iso).getTime() + hours * HOUR).toISOString();
}

export type SlaState = "on-time" | "due-soon" | "breached" | "closed";

export interface SlaReading {
  state: SlaState;
  /** Negative once the deadline has passed. */
  hoursRemaining: number;
  /** 0 to 1, clamped. How much of the window has been consumed. */
  consumed: number;
  /** Which rung the ladder has climbed to, given elapsed time. */
  dueEscalation: EscalationLevel;
  label: string;
}

/** Statuses where the department no longer owes anyone time. */
const CLOSED: IssueStatus[] = ["resolved", "withdrawn"];

/**
 * The whole clock in one function. Deliberately pure and time-injectable so the
 * demo can fast-forward, and so the officer view and the citizen view can never
 * disagree about whether something is late.
 */
export function readSla(issue: Issue, now: Date = new Date()): SlaReading {
  const slaHours = CATEGORY_BY_ID[issue.category].slaHours;
  const elapsed = hoursBetween(issue.filedAt, now);
  const remaining = hoursBetween(now, issue.dueAt);
  const consumed = Math.max(0, Math.min(1, elapsed / slaHours));

  if (CLOSED.includes(issue.status)) {
    return {
      state: "closed",
      hoursRemaining: remaining,
      consumed: 1,
      dueEscalation: issue.escalation,
      label: issue.status === "withdrawn" ? "Withdrawn" : "Closed",
    };
  }

  let dueEscalation: EscalationLevel = 0;
  for (const rung of ESCALATION_LADDER) {
    if (elapsed >= rung.atSlaMultiple * slaHours) dueEscalation = rung.level;
  }

  if (remaining < 0) {
    return {
      state: "breached",
      hoursRemaining: remaining,
      consumed: 1,
      dueEscalation,
      label: `${formatDuration(Math.abs(remaining))} overdue`,
    };
  }

  return {
    state: remaining <= slaHours * 0.25 ? "due-soon" : "on-time",
    hoursRemaining: remaining,
    consumed,
    dueEscalation,
    label: `${formatDuration(remaining)} left`,
  };
}

export function formatDuration(hours: number): string {
  const h = Math.abs(hours);
  if (h < 1) {
    const mins = Math.max(1, Math.round(h * 60));
    return `${mins} min`;
  }
  if (h < 48) {
    const rounded = Math.round(h);
    return `${rounded} ${rounded === 1 ? "hour" : "hours"}`;
  }
  const days = Math.round(h / 24);
  return `${days} ${days === 1 ? "day" : "days"}`;
}

export function formatWhen(iso: string, now: Date = new Date()): string {
  const h = hoursBetween(iso, now);
  if (h < 0.02) return "just now";
  if (h < 24) return `${formatDuration(h)} ago`;
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: d.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export const STATUS_META: Record<
  IssueStatus,
  { label: string; labelHi: string; tone: "neutral" | "warn" | "ok" | "bad" }
> = {
  filed: { label: "Filed", labelHi: "दर्ज", tone: "neutral" },
  assigned: { label: "Assigned", labelHi: "सौंपा गया", tone: "neutral" },
  "in-progress": { label: "Work started", labelHi: "काम शुरू", tone: "warn" },
  "resolved-claimed": {
    label: "Awaiting your confirmation",
    labelHi: "आपकी पुष्टि बाकी",
    tone: "warn",
  },
  resolved: { label: "Resolved", labelHi: "हल हुआ", tone: "ok" },
  "rejected-reopened": { label: "Reopened by citizen", labelHi: "पुनः खोला गया", tone: "bad" },
  escalated: { label: "Escalated", labelHi: "एस्केलेट किया गया", tone: "bad" },
  withdrawn: { label: "Withdrawn by you", labelHi: "आपने वापस ली", tone: "neutral" },
};

export interface WardStats {
  total: number;
  resolved: number;
  pending: number;
  breached: number;
  falseClosures: number;
  resolutionRate: number;
  medianHoursToResolve: number | null;
}

export function computeStats(all: Issue[], now: Date = new Date()): WardStats {
  // A withdrawn complaint is not a failure by the department and not a success
  // either. It leaves the arithmetic completely rather than landing on a side.
  const issues = all.filter((i) => i.status !== "withdrawn");
  const total = issues.length;
  const resolved = issues.filter((i) => i.status === "resolved").length;
  const pending = total - resolved;
  const breached = issues.filter(
    (i) => i.status !== "resolved" && readSla(i, now).state === "breached",
  ).length;
  const falseClosures = issues.filter((i) =>
    i.timeline.some((e) => e.kind === "citizen-rejected"),
  ).length;

  const durations = issues
    .filter((i) => i.status === "resolved")
    .map((i) => {
      const accepted = i.timeline.find((e) => e.kind === "citizen-accepted");
      return accepted ? hoursBetween(i.filedAt, accepted.at) : null;
    })
    .filter((x): x is number => x !== null)
    .sort((a, b) => a - b);

  const medianHoursToResolve = durations.length
    ? durations[Math.floor(durations.length / 2)]
    : null;

  return {
    total,
    resolved,
    pending,
    breached,
    falseClosures,
    resolutionRate: total ? resolved / total : 0,
    medianHoursToResolve,
  };
}

/**
 * Grade is deliberately coarse. A ward report card that reads "C, mostly late"
 * is more useful to a voter than "63.4% within SLA".
 */
export function gradeFor(stats: WardStats): { grade: string; verdict: string } {
  if (stats.total === 0) return { grade: "-", verdict: "Nothing reported yet" };
  const r = stats.resolutionRate;
  const lateShare = stats.total ? stats.breached / stats.total : 0;

  if (r >= 0.85 && lateShare < 0.1) return { grade: "A", verdict: "Fixed on time" };
  if (r >= 0.7) return { grade: "B", verdict: "Mostly fixed, often late" };
  if (r >= 0.5) return { grade: "C", verdict: "Half of it is still open" };
  if (r >= 0.3) return { grade: "D", verdict: "Most complaints go nowhere" };
  return { grade: "F", verdict: "Almost nothing gets fixed" };
}
