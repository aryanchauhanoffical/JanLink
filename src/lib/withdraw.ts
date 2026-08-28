import type { Issue, IssueStatus } from "./types";

/**
 * Taking a complaint back.
 *
 * People file things by mistake. Wrong photo, wrong street, a duplicate of what
 * a neighbour already reported, or a test tap while working out what the app
 * does. If there is no way to take that back, the ward feed slowly fills with
 * noise and the report card counts rubbish against a department that never had
 * a real problem to fix.
 *
 * So withdrawal exists. But it is deliberately NOT a delete, for a reason that
 * goes to the centre of what this product is:
 *
 *   The whole app rests on complaints being a public record that a department
 *   cannot quietly make disappear. A silent delete button hands them exactly
 *   that. Lean on enough complainants in a badly graded ward and the grade
 *   improves without a single pothole being filled.
 *
 * Two rules close that hole:
 *
 *   1. A withdrawal is written on the timeline, with a reason and a time. The
 *      complaint leaves the public feed; the fact that it was taken back does
 *      not leave the record.
 *   2. You cannot withdraw once the department has claimed a fix. From
 *      `resolved-claimed` onward the only answers are accept or reject, because
 *      that is the moment a false closure gets caught, and "please just withdraw
 *      it" must not be an available way out of it.
 *
 * A withdrawn complaint is removed from the report card entirely, numerator and
 * denominator both. It is not a failure by the department, so it must not count
 * against them; it was never a real problem, so it must not count for them
 * either.
 */

/** Statuses a citizen may still take a complaint back from. */
const WITHDRAWABLE: IssueStatus[] = ["filed", "assigned", "in-progress", "escalated"];

export interface WithdrawReason {
  id: string;
  label: string;
  labelHi: string;
  /** Shown once selected, so the consequence is stated before confirming. */
  detail: string;
}

export const WITHDRAW_REASONS: WithdrawReason[] = [
  {
    id: "mistake",
    label: "I filed this by mistake",
    labelHi: "यह गलती से दर्ज हो गई",
    detail: "It will be removed from the ward feed and will not count on the report card.",
  },
  {
    id: "duplicate",
    label: "Someone already reported this",
    labelHi: "यह पहले से दर्ज है",
    detail:
      "The other complaint keeps its clock. Back that one instead so the department sees how many people it affects.",
  },
  {
    id: "wrong-details",
    label: "The photo or the location is wrong",
    labelHi: "फ़ोटो या जगह गलत है",
    detail: "Withdraw this one and file it again with the right photograph.",
  },
  {
    id: "already-fixed",
    label: "It has been fixed already",
    labelHi: "यह ठीक हो चुका है",
    detail:
      "This closes the complaint without crediting the department, because no proof photograph was submitted for it.",
  },
];

export const REASON_BY_ID: Record<string, WithdrawReason> = Object.fromEntries(
  WITHDRAW_REASONS.map((r) => [r.id, r]),
);

export type WithdrawBlock =
  | "not-yours"
  | "awaiting-your-decision"
  | "already-resolved"
  | "already-withdrawn"
  | "reopened";

export interface WithdrawCheck {
  allowed: boolean;
  block?: WithdrawBlock;
  /** Said to the citizen, in their own terms, when it is not allowed. */
  because?: string;
}

/**
 * The one place that decides. The track page, the profile list and any future
 * server route all ask this, so they cannot drift apart.
 */
export function canWithdraw(issue: Issue): WithdrawCheck {
  if (!issue.reportedByYou) {
    return {
      allowed: false,
      block: "not-yours",
      because: "Only the person who filed a complaint can take it back.",
    };
  }
  if (issue.status === "withdrawn") {
    return { allowed: false, block: "already-withdrawn", because: "You have already taken this back." };
  }
  if (issue.status === "resolved-claimed") {
    return {
      allowed: false,
      block: "awaiting-your-decision",
      because:
        "The department has claimed this is fixed and is waiting on your answer. Accept it or send it back. Withdrawing now would erase a closure nobody has checked.",
    };
  }
  if (issue.status === "rejected-reopened") {
    return {
      allowed: false,
      block: "reopened",
      because:
        "You have already rejected a closure on this one. That rejection is part of the record and stays.",
    };
  }
  if (issue.status === "resolved") {
    return { allowed: false, block: "already-resolved", because: "This complaint is closed." };
  }
  if (!WITHDRAWABLE.includes(issue.status)) {
    return { allowed: false, because: "This complaint can no longer be taken back." };
  }
  return { allowed: true };
}

/** Withdrawn complaints stay on your own profile and disappear from everywhere else. */
export function isPublic(issue: Issue): boolean {
  return issue.status !== "withdrawn";
}

/** Convenience for the many list views that all want the same thing. */
export function publicOnly(issues: Issue[]): Issue[] {
  return issues.filter(isPublic);
}

/** The reason text stored on the timeline, read back for display. */
export function withdrawalOf(issue: Issue) {
  return [...issue.timeline].reverse().find((e) => e.kind === "withdrawn");
}
