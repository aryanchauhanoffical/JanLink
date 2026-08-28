"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CONSTITUENCIES } from "@/lib/geo";
import { computeStats, gradeFor } from "@/lib/sla";
import { useStore } from "@/lib/store";
import { cx } from "./ui";

/**
 * Constituencies ranked by the only number that matters to a resident: the
 * share of complaints that were actually fixed and accepted as fixed. Sorted
 * worst-first on the report card, because a league table that leads with the
 * winners is a press release.
 */
export function LeagueTable({
  limit,
  compact,
  worstFirst = false,
}: {
  limit?: number;
  compact?: boolean;
  worstFirst?: boolean;
}) {
  const { issues, ready } = useStore();

  const rows = useMemo(() => {
    const list = CONSTITUENCIES.map((c) => {
      const stats = computeStats(issues.filter((i) => i.constituencyId === c.id));
      return { c, stats, grade: gradeFor(stats) };
    })
      .filter((r) => r.stats.total > 0)
      .sort((a, b) =>
        worstFirst
          ? a.stats.resolutionRate - b.stats.resolutionRate
          : b.stats.resolutionRate - a.stats.resolutionRate,
      );
    return limit ? list.slice(0, limit) : list;
  }, [issues, limit, worstFirst]);

  if (!ready) {
    return (
      <div className="space-y-2 p-2">
        {Array.from({ length: limit ?? 5 }).map((_, i) => (
          <div key={i} className="h-11 animate-pulse rounded-[var(--r-sm)] bg-sunk" />
        ))}
      </div>
    );
  }

  if (compact) {
    return (
      <ul className="space-y-1.5">
        {rows.map(({ c, stats, grade }) => (
          <li key={c.id} className="flex items-center gap-2.5 text-sm">
            <GradeChip grade={grade.grade} />
            <span className="min-w-0 flex-1 truncate text-ink">{c.name}</span>
            <span className="font-mono text-xs tabular-nums text-ink-faint">
              {Math.round(stats.resolutionRate * 100)}%
            </span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] border-collapse text-sm">
        <caption className="sr-only">
          Constituencies by share of complaints confirmed fixed
        </caption>
        <thead>
          <tr className="border-b border-line text-left text-xs text-ink-faint">
            <th scope="col" className="px-3 py-2.5 font-medium">
              Constituency
            </th>
            <th scope="col" className="px-3 py-2.5 font-medium">
              Fixed
            </th>
            <th scope="col" className="px-3 py-2.5 font-medium">
              Late
            </th>
            <th scope="col" className="px-3 py-2.5 text-right font-medium">
              Grade
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ c, stats, grade }) => (
            <tr key={c.id} className="border-b border-line last:border-0">
              <td className="px-3 py-3">
                <Link
                  href={`/scorecard?c=${c.id}`}
                  className="font-medium text-ink underline-offset-4 hover:underline"
                >
                  {c.name}
                </Link>
                <span className="block text-xs text-ink-faint">
                  {c.representative.name}
                </span>
              </td>
              <td className="px-3 py-3 font-mono tabular-nums">
                {stats.resolved}
                <span className="text-ink-faint">/{stats.total}</span>
              </td>
              <td className="px-3 py-3">
                <span
                  className={cx(
                    "font-mono tabular-nums",
                    stats.breached > 0 ? "text-bad" : "text-ink-faint",
                  )}
                >
                  {stats.breached}
                </span>
              </td>
              <td className="px-3 py-3 text-right">
                <GradeChip grade={grade.grade} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GradeChip({ grade }: { grade: string }) {
  const tone =
    grade === "A" || grade === "B"
      ? "border-ok-line bg-ok-soft text-ok"
      : grade === "C"
        ? "border-warn-line bg-warn-soft text-warn"
        : "border-bad-line bg-bad-soft text-bad";
  return (
    <span
      className={cx(
        "inline-flex h-6 w-6 items-center justify-center rounded-full border font-mono text-xs font-semibold",
        tone,
      )}
    >
      {grade}
    </span>
  );
}
