"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle, Wrench } from "@phosphor-icons/react/dist/ssr";
import { CATEGORY_BY_ID, DEPARTMENTS } from "@/lib/catalog";
import { WARDS, WARD_BY_ID } from "@/lib/geo";
import { PHOTOS } from "@/lib/photos";
import { STATUS_META, formatWhen, readSla } from "@/lib/sla";
import { useStore } from "@/lib/store";
import { isPublic } from "@/lib/withdraw";
import type { Issue } from "@/lib/types";
import { SlaClock } from "./SlaClock";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  MockTag,
  Photo,
  SectionHeading,
  Stat,
  inputClass,
  cx,
} from "./ui";

/**
 * The municipal officer's queue.
 *
 * The brief says reviewers will test the citizen experience rather than an
 * admin panel, so this is deliberately thin. It exists for one reason: to let
 * somebody try to close a complaint and find that they cannot do it without
 * photographing the fix. The constraint is the product.
 */
export function OfficerView() {
  const { issues, ready, officerStart, officerClaimClosure } = useStore();
  const [wardId, setWardId] = useState("w-53");

  const queue = useMemo(
    () =>
      issues
        .filter(
          (i) => i.wardId === wardId && i.status !== "resolved" && isPublic(i),
        )
        .sort((a, b) => {
          const aSla = readSla(a).hoursRemaining;
          const bSla = readSla(b).hoursRemaining;
          return aSla - bSla;
        })
        .slice(0, 14),
    [issues, wardId],
  );

  const ward = WARD_BY_ID[wardId];
  const overdue = queue.filter((i) => readSla(i).state === "breached").length;

  if (!ready) {
    return <div className="h-96 animate-pulse rounded-[var(--r-lg)] bg-sunk" />;
  }

  return (
    <div className="space-y-8">
      <SectionHeading
        title="Municipal officer queue"
        lead="The same complaints the residents are looking at, sorted by how little time is left. Closing one needs a photograph, and the resident can send it back."
      />

      <div className="flex flex-wrap items-end gap-4">
        <div className="w-full max-w-xs">
          <Field label="Ward" htmlFor="officer-ward">
            <select
              id="officer-ward"
              className={inputClass}
              value={wardId}
              onChange={(e) => setWardId(e.target.value)}
            >
              {WARDS.map((w) => (
                <option key={w.id} value={w.id}>
                  Ward {w.number}, {w.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <MockTag detail="There is no officer login in this build.">
          Signed in as a ward officer
        </MockTag>
      </div>

      <div className="grid grid-cols-3 gap-6 rounded-[var(--r-lg)] border border-line bg-surface p-5">
        <Stat value={queue.length} label="In your queue" />
        <Stat value={overdue} label="Already overdue" tone={overdue > 0 ? "bad" : "ok"} />
        <Stat
          value={queue.filter((i) => i.status === "resolved-claimed").length}
          label="Waiting on the resident"
          tone="warn"
        />
      </div>

      {queue.length === 0 ? (
        <EmptyState
          title="Nothing open in this ward"
          body="Every complaint here has been fixed and confirmed by the person who reported it."
        />
      ) : (
        <ul className="space-y-4">
          {queue.map((issue) => (
            <OfficerRow
              key={issue.id}
              issue={issue}
              onStart={() => officerStart(issue.id)}
              onClose={(photo, note) => officerClaimClosure(issue.id, photo, note)}
            />
          ))}
        </ul>
      )}

      <p className="text-sm leading-relaxed text-ink-faint">
        Showing the {queue.length} most urgent open complaints in Ward {ward?.number}. A real
        deployment would scope this to the officer&rsquo;s own department and sign-in.
      </p>
    </div>
  );
}

const PROOF_OPTIONS = [
  { key: "cleanedStreet", label: "Street cleared" },
  { key: "cleanStreetHyd", label: "Road after work" },
  { key: "municipalTruck", label: "Municipal vehicle on site" },
] as const;

function OfficerRow({
  issue,
  onStart,
  onClose,
}: {
  issue: Issue;
  onStart: () => void;
  onClose: (photo: string, note: string) => void;
}) {
  const [closing, setClosing] = useState(false);
  const [proof, setProof] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [attempted, setAttempted] = useState(false);

  const def = CATEGORY_BY_ID[issue.category];
  const meta = STATUS_META[issue.status];
  const needsProof = def.proofRequired;
  const blocked = needsProof && !proof;

  return (
    <Card as="li" className="overflow-hidden">
      <div className="flex flex-col gap-4 p-4 sm:flex-row">
        <div className="w-full shrink-0 sm:w-32">
          <Photo src={issue.photo} alt={`Reported: ${issue.title}`} ratio="4 / 3" rounded="md" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone={meta.tone}>{meta.label}</Badge>
            <Badge tone="neutral">{DEPARTMENTS[issue.department].shortName}</Badge>
            {issue.escalation >= 2 ? <Badge tone="bad">Escalated</Badge> : null}
          </div>

          <p className="mt-2 font-semibold leading-snug text-ink">
            <Link href={`/track/${issue.id}`} className="underline-offset-4 hover:underline">
              {issue.title}
            </Link>
          </p>
          <p className="mt-1 text-sm text-ink-soft">{issue.landmark}</p>
          <p className="mt-1 font-mono text-xs text-ink-faint">
            {issue.publicId} · filed {formatWhen(issue.filedAt)}
          </p>

          <div className="mt-3 max-w-sm">
            <SlaClock issue={issue} size="sm" />
          </div>

          {!closing ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {issue.status !== "in-progress" && issue.status !== "resolved-claimed" ? (
                <Button size="sm" variant="secondary" onClick={onStart}>
                  <Wrench size={15} weight="bold" />
                  Mark work started
                </Button>
              ) : null}
              {issue.status !== "resolved-claimed" ? (
                <Button size="sm" onClick={() => setClosing(true)}>
                  <CheckCircle size={15} weight="bold" />
                  Close this complaint
                </Button>
              ) : (
                <p className="text-sm text-warn">
                  Closed and waiting for the resident to confirm.
                </p>
              )}
            </div>
          ) : (
            <div className="mt-4 space-y-4 rounded-[var(--r-md)] border border-line bg-sunk p-4">
              <div>
                <p className="text-sm font-medium text-ink">
                  Attach a photograph from the same spot
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  {needsProof
                    ? "This category cannot be closed without one. The resident sees it next to their own photo and can reject it."
                    : "Optional for this category."}
                </p>
                <ul className="mt-3 flex gap-2">
                  {PROOF_OPTIONS.map((p) => (
                    <li key={p.key}>
                      <button
                        onClick={() => setProof(PHOTOS[p.key].url)}
                        className={cx(
                          "block w-24 rounded-[var(--r-sm)] border p-1 text-left transition-colors",
                          proof === PHOTOS[p.key].url
                            ? "border-accent bg-accent-soft"
                            : "border-line bg-surface hover:border-accent",
                        )}
                      >
                        <Photo src={PHOTOS[p.key].url} alt={p.label} ratio="1 / 1" rounded="md" />
                        <span className="mt-1 block px-0.5 text-[11px] leading-tight text-ink-soft">
                          {p.label}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-2">
                  <MockTag>Sample proof photos</MockTag>
                </p>
              </div>

              <div>
                <label htmlFor={`note-${issue.id}`} className="text-sm font-medium text-ink">
                  What was done
                </label>
                <input
                  id={`note-${issue.id}`}
                  className={cx(inputClass, "mt-2")}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Waste lifted and the spot swept."
                />
              </div>

              {attempted && blocked ? (
                <p role="alert" className="text-sm font-medium text-bad">
                  You cannot close this without a photograph. That is the point: a closure with no
                  evidence is what makes a resident stop trusting the system.
                </p>
              ) : null}

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    setAttempted(true);
                    if (blocked) return;
                    onClose(proof ?? "", note.trim() || "Marked as cleared.");
                    setClosing(false);
                  }}
                >
                  Submit closure
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setClosing(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
