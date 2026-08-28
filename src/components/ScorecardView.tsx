"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, Warning } from "@phosphor-icons/react/dist/ssr";
import { CATEGORY_BY_ID } from "@/lib/catalog";
import { CONSTITUENCIES, CONSTITUENCY_BY_ID, WARDS } from "@/lib/geo";
import { computeStats, formatDuration, gradeFor, formatWhen } from "@/lib/sla";
import { useStore } from "@/lib/store";
import { publicOnly } from "@/lib/withdraw";
import { LeagueTable } from "./LeagueTable";
import { RepresentativeCard } from "./RepresentativeCard";
import {
  Badge,
  ButtonLink,
  Card,
  Field,
  Photo,
  SectionHeading,
  Stat,
  inputClass,
  cx,
} from "./ui";

/**
 * The report card.
 *
 * Everything else in the product exists so that this page can be true. It is
 * deliberately not a dashboard: no filters on the headline numbers, no date
 * pickers, no way to slice the record until it flatters somebody. One
 * constituency, four numbers, the worst outstanding complaints, and the face of
 * the person the ward elected.
 */
export function ScorecardView() {
  const { issues, ready } = useStore();
  const params = useSearchParams();
  const [selected, setSelected] = useState<string>(params.get("c") ?? "narela");

  const constituency = CONSTITUENCY_BY_ID[selected] ?? CONSTITUENCIES[0];

  const inConstituency = useMemo(
    () => publicOnly(issues.filter((i) => i.constituencyId === constituency.id)),
    [issues, constituency.id],
  );

  const stats = useMemo(() => computeStats(inConstituency), [inConstituency]);
  const grade = gradeFor(stats);

  const worstOpen = useMemo(
    () =>
      inConstituency
        .filter((i) => i.status !== "resolved" && i.escalation >= 2)
        .sort((a, b) => +new Date(a.filedAt) - +new Date(b.filedAt))
        .slice(0, 6),
    [inConstituency],
  );

  const byWard = useMemo(
    () =>
      WARDS.filter((w) => w.constituencyId === constituency.id)
        .map((w) => {
          const s = computeStats(inConstituency.filter((i) => i.wardId === w.id));
          return { ward: w, stats: s, grade: gradeFor(s) };
        })
        .sort((a, b) => a.stats.resolutionRate - b.stats.resolutionRate),
    [inConstituency, constituency.id],
  );

  if (!ready) {
    return (
      <div className="space-y-4">
        <div className="h-12 w-2/3 animate-pulse rounded bg-sunk" />
        <div className="h-52 animate-pulse rounded-[var(--r-lg)] bg-sunk" />
        <div className="h-72 animate-pulse rounded-[var(--r-lg)] bg-sunk" />
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div>
        <SectionHeading
          title="Ward report card"
          lead="What people reported in this constituency over the last year, and how much of it was actually put right. This is the page to open before the next election."
        />
        <div className="mt-6 max-w-sm">
          <Field label="Constituency" htmlFor="constituency">
            <select
              id="constituency"
              className={inputClass}
              value={constituency.id}
              onChange={(e) => setSelected(e.target.value)}
            >
              {CONSTITUENCIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      {/* -------------------------------------------------- the verdict */}
      <RepresentativeCard constituency={constituency} stats={stats} />

      <div className="grid grid-cols-2 gap-6 rounded-[var(--r-lg)] border border-line bg-surface p-6 sm:grid-cols-4">
        <Stat value={stats.total} label="Complaints reported" sub="last 12 months" />
        <Stat
          value={`${Math.round(stats.resolutionRate * 100)}%`}
          label="Confirmed fixed"
          tone={stats.resolutionRate >= 0.7 ? "ok" : stats.resolutionRate >= 0.5 ? "warn" : "bad"}
          sub="accepted by the person who reported it"
        />
        <Stat
          value={
            stats.medianHoursToResolve ? formatDuration(stats.medianHoursToResolve) : "n/a"
          }
          label="Typical time to fix"
          sub="median, filed to accepted"
        />
        <Stat
          value={stats.falseClosures}
          label="Closed without fixing"
          tone={stats.falseClosures > 0 ? "bad" : "ok"}
          sub="citizen rejected the proof"
        />
      </div>

      <div
        className={cx(
          "rounded-[var(--r-lg)] border p-6",
          grade.grade === "A" || grade.grade === "B"
            ? "border-ok-line bg-ok-soft"
            : grade.grade === "C"
              ? "border-warn-line bg-warn-soft"
              : "border-bad-line bg-bad-soft",
        )}
      >
        <p
          className={cx(
            "text-lg font-semibold",
            grade.grade === "A" || grade.grade === "B"
              ? "text-ok"
              : grade.grade === "C"
                ? "text-warn"
                : "text-bad",
          )}
        >
          {constituency.name}: {grade.verdict.toLowerCase()}.
        </p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
          {stats.resolved} of {stats.total} complaints were fixed and confirmed by the person who
          reported them. {stats.breached} are still open past their promised deadline
          {stats.falseClosures > 0
            ? `, and ${stats.falseClosures} were marked resolved by the department and then rejected by the citizen as not fixed`
            : ""}
          .
        </p>
      </div>

      {/* ----------------------------------------------------- by ward */}
      <section>
        <h2 className="text-xl font-semibold tracking-tight">Ward by ward, worst first</h2>
        <ul className="mt-5 divide-y divide-line rounded-[var(--r-lg)] border border-line bg-surface">
          {byWard.map(({ ward, stats: s, grade: g }) => (
            <li key={ward.id} className="flex items-center gap-4 p-4">
              <span
                className={cx(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-mono text-sm font-semibold",
                  g.grade === "A" || g.grade === "B"
                    ? "border-ok-line bg-ok-soft text-ok"
                    : g.grade === "C"
                      ? "border-warn-line bg-warn-soft text-warn"
                      : "border-bad-line bg-bad-soft text-bad",
                )}
              >
                {g.grade}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink">
                  Ward {ward.number}, {ward.name}
                </p>
                <p className="text-sm text-ink-soft">
                  {s.resolved} of {s.total} fixed
                  {s.breached > 0 ? ` · ${s.breached} past the deadline` : ""}
                </p>
              </div>
              <Link
                href={`/feed?ward=${ward.id}`}
                className="shrink-0 text-sm font-medium text-accent underline-offset-4 hover:underline"
              >
                Open feed
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* --------------------------------------------- the open failures */}
      {worstOpen.length > 0 ? (
        <section>
          <h2 className="text-xl font-semibold tracking-tight">
            Still open, long past the deadline
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink-soft">
            These have each passed at least twice the window their department is held to. Every
            one of them has a photograph, a date and a named department attached.
          </p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {worstOpen.map((issue) => (
              <Card as="li" key={issue.id} className="overflow-hidden">
                <Link href={`/track/${issue.id}`} className="flex gap-4 p-4">
                  <div className="w-24 shrink-0">
                    <Photo
                      src={issue.photo}
                      alt={`Photograph filed with: ${issue.title}`}
                      ratio="1 / 1"
                      rounded="md"
                    />
                  </div>
                  <div className="min-w-0">
                    <Badge tone="bad">
                      <Warning size={12} weight="fill" />
                      {issue.escalation >= 3 ? "With the MLA office" : "Escalated"}
                    </Badge>
                    <p className="mt-2 font-medium leading-snug text-ink">{issue.title}</p>
                    <p className="mt-1 text-xs text-ink-faint">
                      Filed {formatWhen(issue.filedAt)} · {CATEGORY_BY_ID[issue.category].label}
                    </p>
                  </div>
                </Link>
              </Card>
            ))}
          </ul>
        </section>
      ) : null}

      {/* ------------------------------------------------- everyone else */}
      <section>
        <h2 className="text-xl font-semibold tracking-tight">Every constituency in the city</h2>
        <Card className="mt-5 overflow-hidden p-1">
          <LeagueTable worstFirst />
        </Card>
        <p className="mt-4 text-sm leading-relaxed text-ink-faint">
          Sorted worst first. A league table that opens with the winners is a press release.
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/report" size="lg">
          Report something in your ward
          <ArrowRight size={18} weight="bold" />
        </ButtonLink>
        <ButtonLink href="/honesty" size="lg" variant="secondary">
          How these numbers were made
        </ButtonLink>
      </div>
    </div>
  );
}
