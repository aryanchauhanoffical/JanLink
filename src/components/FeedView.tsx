"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { CATEGORIES } from "@/lib/catalog";
import { CONSTITUENCIES, CONSTITUENCY_BY_ID, WARDS, WARD_BY_ID } from "@/lib/geo";
import { computeStats } from "@/lib/sla";
import { useStore } from "@/lib/store";
import { publicOnly } from "@/lib/withdraw";
import type { CategoryId, IssueStatus } from "@/lib/types";
import { IssueCard } from "./IssueCard";
import { RepresentativeCard } from "./RepresentativeCard";
import {
  Badge,
  Button,
  ButtonLink,
  EmptyState,
  Field,
  SkeletonCard,
  Stat,
  inputClass,
  cx,
} from "./ui";

type StatusFilter = "all" | "open" | "late" | "resolved";

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "open", label: "Still open" },
  { id: "late", label: "Past the deadline" },
  { id: "resolved", label: "Fixed" },
];

const OPEN: IssueStatus[] = [
  "filed",
  "assigned",
  "in-progress",
  "resolved-claimed",
  "rejected-reopened",
  "escalated",
];

const PAGE = 12;

export function FeedView() {
  const { issues, ready, session } = useStore();
  const params = useSearchParams();

  // A ward in the URL wins, so the "open feed" links on the report card land
  // where they say they will.
  const requested = params.get("ward");
  const [wardId, setWardId] = useState<string>(
    (requested && WARD_BY_ID[requested] ? requested : null) ?? session?.wardId ?? "w-53",
  );
  const [status, setStatus] = useState<StatusFilter>("all");
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [limit, setLimit] = useState(PAGE);

  const ward = WARD_BY_ID[wardId];
  const constituency = ward ? CONSTITUENCY_BY_ID[ward.constituencyId] : null;

  const inWard = useMemo(
    // Withdrawn complaints leave the public feed. They stay on the filer's own
    // profile, and the withdrawal stays on the record. See lib/withdraw.ts.
    () => publicOnly(issues.filter((i) => i.wardId === wardId)),
    [issues, wardId],
  );
  const stats = useMemo(() => computeStats(inWard), [inWard]);

  const filtered = useMemo(() => {
    return inWard.filter((i) => {
      if (category !== "all" && i.category !== category) return false;
      if (status === "open") return OPEN.includes(i.status);
      if (status === "resolved") return i.status === "resolved";
      if (status === "late") return i.escalation >= 1 && i.status !== "resolved";
      return true;
    });
  }, [inWard, status, category]);

  const visible = filtered.slice(0, limit);

  if (!ready) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* --------------------------------------------------- ward picker */}
      <div className="grid items-end gap-4 sm:grid-cols-2">
        <Field
          label="Which ward are you looking at?"
          htmlFor="ward-pick"
          hint="Everything reported inside this ward, by anyone."
        >
          <select
            id="ward-pick"
            className={inputClass}
            value={wardId}
            onChange={(e) => {
              setWardId(e.target.value);
              setLimit(PAGE);
            }}
          >
            {CONSTITUENCIES.map((c) => (
              <optgroup key={c.id} label={c.name}>
                {WARDS.filter((w) => w.constituencyId === c.id).map((w) => (
                  <option key={w.id} value={w.id}>
                    Ward {w.number}, {w.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>

        <Field
          label="Type of problem"
          htmlFor="cat-pick"
          hint="Narrow the list to one kind of complaint."
        >
          <select
            id="cat-pick"
            className={inputClass}
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as CategoryId | "all");
              setLimit(PAGE);
            }}
          >
            <option value="all">Everything</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {/* ----------------------------------------------------- ward stats */}
      <div className="grid grid-cols-2 gap-6 rounded-[var(--r-lg)] border border-line bg-surface p-5 sm:grid-cols-4">
        <Stat value={stats.total} label="Reported" sub="in the last year" />
        <Stat
          value={`${Math.round(stats.resolutionRate * 100)}%`}
          label="Confirmed fixed"
          tone={stats.resolutionRate >= 0.7 ? "ok" : stats.resolutionRate >= 0.5 ? "warn" : "bad"}
        />
        <Stat
          value={stats.breached}
          label="Past the deadline"
          tone={stats.breached > 0 ? "bad" : "ok"}
        />
        <Stat
          value={stats.falseClosures}
          label="Closed without fixing"
          tone={stats.falseClosures > 0 ? "bad" : "ok"}
          sub="rejected by the citizen"
        />
      </div>

      {/* --------------------------------------------------- status chips */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => {
              setStatus(f.id);
              setLimit(PAGE);
            }}
            aria-pressed={status === f.id}
            className={cx(
              "min-h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors",
              status === f.id
                ? "border-accent bg-accent text-accent-on"
                : "border-line-strong bg-surface text-ink-soft hover:border-accent hover:text-accent",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* --------------------------------------------------------- feed */}
      {visible.length === 0 ? (
        <EmptyState
          title="Nothing matches that filter"
          body="Try a different status or category, or be the first to report something in this ward."
          action={<ButtonLink href="/report">Report a problem</ButtonLink>}
        />
      ) : (
        <>
          <p className="text-sm text-ink-soft">
            Showing {visible.length} of {filtered.length} complaints in{" "}
            <span className="font-medium text-ink">
              Ward {ward?.number}, {ward?.name}
            </span>
          </p>
          <ul className="grid gap-4 sm:grid-cols-2">
            {visible.map((issue) => (
              <IssueCard key={issue.id} issue={issue} />
            ))}
          </ul>
          {filtered.length > visible.length ? (
            <div className="flex justify-center">
              <Button variant="secondary" size="lg" onClick={() => setLimit((l) => l + PAGE)}>
                Show more
                <Badge tone="neutral">{filtered.length - visible.length} left</Badge>
              </Button>
            </div>
          ) : null}
        </>
      )}

      {/* --------------------------------------------------- who answers */}
      {constituency ? (
        <div className="pt-4">
          <h2 className="mb-3 font-semibold text-ink">
            Who answers for this ward
          </h2>
          <RepresentativeCard
            constituency={constituency}
            stats={computeStats(issues.filter((i) => i.constituencyId === constituency.id))}
          />
        </div>
      ) : null}
    </div>
  );
}
