"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowUUpLeft,
  ArrowUp,
  CheckCircle,
  Copy,
  Prohibit,
  Trash,
  Warning,
} from "@phosphor-icons/react/dist/ssr";
import { CATEGORY_BY_ID, DEPARTMENTS, ESCALATION_LADDER } from "@/lib/catalog";
import { CONSTITUENCY_BY_ID, WARD_BY_ID } from "@/lib/geo";
import { STATUS_META, formatDateTime, formatWhen, readSla } from "@/lib/sla";
import { useStore } from "@/lib/store";
import type { Issue } from "@/lib/types";
import {
  REASON_BY_ID,
  WITHDRAW_REASONS,
  canWithdraw,
  withdrawalOf,
} from "@/lib/withdraw";
import { RepresentativeCard } from "./RepresentativeCard";
import { SlaClock } from "./SlaClock";
import { Timeline } from "./Timeline";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  Photo,
  cx,
} from "./ui";

export function TrackView({ id }: { id: string }) {
  const { byId, ready, toggleUpvote } = useStore();
  const params = useSearchParams();
  const isNew = params.get("new") === "1";
  const issue = byId(id);

  if (!ready) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-1/2 animate-pulse rounded bg-sunk" />
        <div className="h-56 animate-pulse rounded-[var(--r-lg)] bg-sunk" />
        <div className="h-40 animate-pulse rounded-[var(--r-lg)] bg-sunk" />
      </div>
    );
  }

  if (!issue) {
    return (
      <EmptyState
        title="That complaint is not on this device"
        body="Complaints you file live in this browser only, so a link opened elsewhere will not find them. Open the ward feed to see everything that has been reported."
        action={<ButtonLink href="/feed">Open the ward feed</ButtonLink>}
      />
    );
  }

  const def = CATEGORY_BY_ID[issue.category];
  const dept = DEPARTMENTS[issue.department];
  const ward = WARD_BY_ID[issue.wardId];
  const constituency = CONSTITUENCY_BY_ID[issue.constituencyId];
  const sla = readSla(issue);
  const meta = STATUS_META[issue.status];

  return (
    <div className="space-y-6">
      {isNew ? (
        <div className="flex items-start gap-3 rounded-[var(--r-lg)] border border-ok-line bg-ok-soft p-4">
          <CheckCircle size={22} weight="fill" className="mt-0.5 shrink-0 text-ok" />
          <div>
            <p className="font-semibold text-ok">Filed. The clock has started.</p>
            <p className="mt-1 text-sm leading-relaxed text-ok/90">
              Quote {issue.publicId} if you ever call the office. Nothing else is needed from you
              until the department claims it is fixed.
            </p>
          </div>
        </div>
      ) : null}

      {issue.status === "withdrawn" ? <WithdrawnBanner issue={issue} /> : null}

      {/* -------------------------------------------------------- header */}
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={meta.tone}>{meta.label}</Badge>
          {issue.escalation >= 3 ? (
            <Badge tone="bad">
              <Warning size={13} weight="fill" />
              Flagged to the MLA office
            </Badge>
          ) : null}
          {issue.mergedReports ? (
            <Badge tone="neutral">{issue.mergedReports} people reported this</Badge>
          ) : null}
        </div>

        <h1 className="mt-3 text-2xl font-semibold leading-snug tracking-tight text-balance">
          {issue.title}
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          {issue.landmark} · Ward {ward?.number}, {ward?.name}
        </p>
        <ComplaintNumber value={issue.publicId} />
      </div>

      {issue.photo ? (
        <Photo src={issue.photo} alt={`Photograph filed with the complaint: ${issue.title}`} priority />
      ) : null}

      {/* ---------------------------------------------------- the clock */}
      <Card className="p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-semibold text-ink">
            {sla.state === "closed" ? "This complaint is closed" : "Time the department has"}
          </h2>
          <span className="text-xs text-ink-faint">{def.label}</span>
        </div>
        <div className="mt-4">
          <SlaClock issue={issue} />
        </div>
        <dl className="mt-5 grid gap-x-6 gap-y-3 border-t border-line pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-ink-faint">Held by</dt>
            <dd className="font-medium text-ink">{holderFor(issue)}</dd>
          </div>
          <div>
            <dt className="text-ink-faint">Department</dt>
            <dd className="font-medium text-ink">{dept.name}</dd>
          </div>
          <div>
            <dt className="text-ink-faint">Filed</dt>
            <dd className="font-medium text-ink">{formatDateTime(issue.filedAt)}</dd>
          </div>
          <div>
            <dt className="text-ink-faint">Promised by</dt>
            <dd className="font-medium text-ink">{formatDateTime(issue.dueAt)}</dd>
          </div>
        </dl>
      </Card>

      {/* --------------------------------------- the decision that matters */}
      {issue.status === "resolved-claimed" ? <ClosureReview issue={issue} /> : null}

      {/* ------------------------------------------------------- ladder */}
      <Card className="p-5">
        <h2 className="font-semibold text-ink">What happens if nobody acts</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
          You do not have to chase this or find an escalation form. Each step below fires on its
          own when the time passes.
        </p>
        <ol className="mt-5 space-y-0">
          {ESCALATION_LADDER.map((rung) => {
            const reached = issue.escalation >= rung.level;
            const current = issue.escalation === rung.level && issue.status !== "resolved";
            return (
              <li key={rung.level} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span
                    className={cx(
                      "mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2",
                      reached
                        ? current
                          ? "border-bad bg-bad"
                          : "border-accent bg-accent"
                        : "border-line-strong bg-surface",
                    )}
                  />
                  {rung.level < 4 ? (
                    <span
                      className={cx(
                        "w-0.5 flex-1",
                        reached && issue.escalation > rung.level ? "bg-accent" : "bg-line",
                      )}
                    />
                  ) : null}
                </div>
                <div className={cx("pb-5", !reached && "opacity-55")}>
                  <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                    {rung.to}
                    {current ? <Badge tone="bad">Here now</Badge> : null}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{rung.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </Card>

      {/* ----------------------------------------------------- timeline */}
      <Card className="p-5">
        <h2 className="font-semibold text-ink">Everything that has happened</h2>
        <div className="mt-5">
          <Timeline events={issue.timeline} />
        </div>
      </Card>

      {/* --------------------------------------------------- the person */}
      {constituency ? (
        <div>
          <h2 className="mb-3 font-semibold text-ink">Who this counts against</h2>
          <RepresentativeCard constituency={constituency} />
        </div>
      ) : null}

      {/* ------------------------------------------------------ actions */}
      <div className="flex flex-wrap gap-3">
        <Button
          variant={issue.upvotedByYou ? "primary" : "secondary"}
          onClick={() => toggleUpvote(issue.id)}
          aria-pressed={issue.upvotedByYou}
        >
          <ArrowUp size={17} weight="bold" />
          {issue.upvotedByYou ? "You said this affects you" : "This affects me too"}
          <span className="font-mono tabular-nums">{issue.upvotes}</span>
        </Button>
        <ButtonLink href="/feed" variant="ghost">
          Back to the ward feed
        </ButtonLink>
      </div>

      {issue.reportedByYou && issue.status !== "withdrawn" ? (
        <WithdrawPanel issue={issue} />
      ) : null}

      <p className="text-xs leading-relaxed text-ink-faint">
        Complaints filed in this prototype are stored in your browser and are not sent to any
        municipal body.{" "}
        <Link href="/honesty" className="underline underline-offset-2 hover:text-ink">
          What is real and what is mocked
        </Link>
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- pieces */

/**
 * The screen the rest of the product exists to make possible.
 *
 * On the portals we are replacing, the department closing a ticket is the end
 * of the story. Here it is a claim that the person who reported the problem can
 * refuse, with the department's own photograph as the evidence in front of them.
 */
function ClosureReview({ issue }: { issue: Issue }) {
  const { acceptClosure, rejectClosure } = useStore();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");

  const claim = [...issue.timeline].reverse().find((e) => e.kind === "closure-claimed");
  const proof = issue.proofPhoto ?? claim?.photo;

  return (
    <Card className="overflow-hidden border-warn-line">
      <div className="border-b border-warn-line bg-warn-soft px-5 py-3">
        <p className="font-semibold text-warn">
          {DEPARTMENTS[issue.department].shortName} says this is fixed. Do you agree?
        </p>
      </div>

      <div className="space-y-5 p-5">
        <p className="text-sm leading-relaxed text-ink-soft">
          Nothing is counted as resolved until you accept it. If this photograph does not show
          your problem fixed, reject it: the complaint escalates immediately and the clock does
          not restart.
        </p>

        {proof ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium text-ink-faint">What you reported</p>
              <Photo src={issue.photo} alt="The photograph you filed" ratio="4 / 3" rounded="md" />
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-ink-faint">
                What the department sent back
              </p>
              <Photo
                src={proof}
                alt="The photograph the department submitted as proof of the fix"
                ratio="4 / 3"
                rounded="md"
              />
            </div>
          </div>
        ) : null}

        {claim ? (
          <p className="text-xs text-ink-faint">
            Claimed by {claim.actor}, {formatWhen(claim.at)}.
          </p>
        ) : null}

        {rejecting ? (
          <div className="space-y-3">
            <label htmlFor="reject-reason" className="block text-sm font-medium text-ink">
              What is still wrong?
            </label>
            <textarea
              id="reject-reason"
              rows={3}
              className="w-full resize-y rounded-[var(--r-sm)] border border-line-strong bg-surface px-3.5 py-3 text-[16px] text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="The photo shows a different corner. The waste is still there."
            />
            <div className="flex flex-wrap gap-3">
              <Button
                variant="danger"
                disabled={reason.trim().length < 4}
                onClick={() => rejectClosure(issue.id, reason.trim())}
              >
                <Prohibit size={17} weight="bold" />
                Send it back
              </Button>
              <Button variant="ghost" onClick={() => setRejecting(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={() => acceptClosure(issue.id)}>
              <CheckCircle size={19} weight="bold" />
              Yes, it is fixed
            </Button>
            <Button size="lg" variant="danger" onClick={() => setRejecting(true)}>
              <Prohibit size={19} weight="bold" />
              No, it is not fixed
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

function ComplaintNumber({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        } catch {
          setCopied(false);
        }
      }}
      className="mt-3 inline-flex items-center gap-2 rounded-[var(--r-sm)] border border-line bg-surface px-3 py-2 font-mono text-sm text-ink"
    >
      {value}
      <Copy size={15} className="text-ink-faint" />
      <span className="text-xs font-sans text-ink-faint">{copied ? "copied" : "copy"}</span>
    </button>
  );
}

function holderFor(issue: Issue): string {
  if (issue.status === "resolved") return "Closed";
  return ESCALATION_LADDER.find((r) => r.level === issue.escalation)?.to ?? "Ward officer";
}

/**
 * Taking a complaint back.
 *
 * Filing is one tap and a photograph, which is the point, and it means people
 * will sometimes file the wrong thing: a duplicate, a blurred photo, a test tap
 * while working out what the app does. Without a way out, the ward feed fills
 * with noise and the report card counts rubbish against a department.
 *
 * What this is not is a delete. The rules and the reasoning live in
 * lib/withdraw.ts; the short version is that a button which makes a complaint
 * silently disappear is the one thing that would break the rest of this
 * product, so the withdrawal is written on the record and it is unavailable
 * from the moment the department claims a fix.
 */
function WithdrawPanel({ issue }: { issue: Issue }) {
  const { withdrawIssue } = useStore();
  const [open, setOpen] = useState(false);
  const [reasonId, setReasonId] = useState<string>("");
  const [note, setNote] = useState("");

  const check = canWithdraw(issue);
  const chosen = reasonId ? REASON_BY_ID[reasonId] : undefined;

  if (!check.allowed) {
    return (
      <Card className="p-5">
        <h2 className="text-sm font-semibold text-ink">Can this be taken back?</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{check.because}</p>
      </Card>
    );
  }

  if (!open) {
    return (
      <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2 className="text-sm font-semibold text-ink">Filed this by mistake?</h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            You can take it back until the department claims it is fixed.
          </p>
        </div>
        <Button variant="ghost" onClick={() => setOpen(true)}>
          <Trash size={16} />
          Withdraw this complaint
        </Button>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-line bg-sunk px-5 py-3">
        <p className="font-semibold text-ink">Why are you taking this back?</p>
      </div>

      <div className="space-y-5 p-5">
        <fieldset className="space-y-2">
          <legend className="sr-only">Reason for withdrawing</legend>
          {WITHDRAW_REASONS.map((r) => (
            <label
              key={r.id}
              className={cx(
                "flex cursor-pointer items-start gap-3 rounded-[var(--r-sm)] border p-3.5 transition-colors",
                reasonId === r.id
                  ? "border-accent bg-accent-soft"
                  : "border-line bg-surface hover:border-line-strong",
              )}
            >
              <input
                type="radio"
                name="withdraw-reason"
                value={r.id}
                checked={reasonId === r.id}
                onChange={() => setReasonId(r.id)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink">{r.label}</span>
                {reasonId === r.id ? (
                  <span className="mt-1 block text-xs leading-relaxed text-ink-soft">
                    {r.detail}
                  </span>
                ) : null}
              </span>
            </label>
          ))}
        </fieldset>

        <div>
          <label htmlFor="withdraw-note" className="block text-sm font-medium text-ink">
            Anything to add? <span className="font-normal text-ink-faint">Optional.</span>
          </label>
          <textarea
            id="withdraw-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="I meant to photograph the next lane."
            className="mt-2 w-full resize-y rounded-[var(--r-sm)] border border-line-strong bg-surface px-3.5 py-3 text-[16px] text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
          />
        </div>

        <p className="rounded-[var(--r-sm)] border border-line bg-sunk px-3.5 py-3 text-xs leading-relaxed text-ink-soft">
          It leaves the ward feed and stops counting on the report card. The fact that you withdrew
          it, and the reason, stay on this complaint&rsquo;s record, so that withdrawing can never
          become a quiet way to make an inconvenient complaint disappear. You can put it back
          afterwards.
        </p>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="danger"
            disabled={!chosen}
            onClick={() => withdrawIssue(issue.id, reasonId, note)}
          >
            <Trash size={17} weight="bold" />
            Withdraw {issue.publicId}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setOpen(false);
              setReasonId("");
              setNote("");
            }}
          >
            Keep it open
          </Button>
        </div>
      </div>
    </Card>
  );
}

function WithdrawnBanner({ issue }: { issue: Issue }) {
  const { restoreIssue } = useStore();
  const event = withdrawalOf(issue);

  return (
    <div className="rounded-[var(--r-lg)] border border-line-strong bg-sunk p-5">
      <div className="flex items-start gap-3">
        <Trash size={20} className="mt-0.5 shrink-0 text-ink-faint" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink">You took this complaint back</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            {event?.note ? `${event.note}. ` : ""}
            It is off the ward feed and out of the report card. Only you can see it.
          </p>
          <div className="mt-4">
            <Button variant="secondary" onClick={() => restoreIssue(issue.id)}>
              <ArrowUUpLeft size={16} weight="bold" />
              Put it back
            </Button>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-faint">
            Putting it back does not reset the clock. The deadline still runs from{" "}
            {formatDateTime(issue.filedAt)}, when you first filed it.
          </p>
        </div>
      </div>
    </div>
  );
}
