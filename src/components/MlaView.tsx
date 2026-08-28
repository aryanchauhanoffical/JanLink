"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Warning } from "@phosphor-icons/react/dist/ssr";
import { CATEGORIES, CATEGORY_BY_ID, DEPARTMENTS } from "@/lib/catalog";
import { CONSTITUENCIES, CONSTITUENCY_BY_ID, WARDS } from "@/lib/geo";
import { computeStats, formatWhen, gradeFor } from "@/lib/sla";
import { useStore } from "@/lib/store";
import { publicOnly } from "@/lib/withdraw";
import { RepresentativeCard } from "./RepresentativeCard";
import {
  Badge,
  Card,
  Field,
  MockTag,
  Photo,
  SectionHeading,
  Stat,
  inputClass,
  cx,
} from "./ui";

/**
 * The representative's own view.
 *
 * The argument this product makes is that accountability only works if it runs
 * in both directions: the resident can see who is answerable, and the person
 * answerable can see exactly what is being counted against them, before it
 * becomes a number on a report card. Nothing here is hidden from the public
 * pages, which is the point.
 */
export function MlaView() {
  const { issues, ready } = useStore();
  const [id, setId] = useState("narela");
  const constituency = CONSTITUENCY_BY_ID[id] ?? CONSTITUENCIES[0];

  const mine = useMemo(
    () => publicOnly(issues.filter((i) => i.constituencyId === constituency.id)),
    [issues, constituency.id],
  );

  const stats = useMemo(() => computeStats(mine), [mine]);
  const grade = gradeFor(stats);

  const escalatedToMe = useMemo(
    () =>
      mine
        .filter((i) => i.escalation >= 3 && i.status !== "resolved")
        .sort((a, b) => +new Date(a.filedAt) - +new Date(b.filedAt)),
    [mine],
  );

  const byDepartment = useMemo(() => {
    const map = new Map<string, { open: number; late: number }>();
    for (const i of mine) {
      if (i.status === "resolved") continue;
      const key = i.department;
      const entry = map.get(key) ?? { open: 0, late: 0 };
      entry.open += 1;
      if (i.escalation >= 1) entry.late += 1;
      map.set(key, entry);
    }
    return [...map.entries()]
      .map(([dept, v]) => ({ dept, ...v }))
      .sort((a, b) => b.late - a.late);
  }, [mine]);

  const byCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const i of mine) counts.set(i.category, (counts.get(i.category) ?? 0) + 1);
    return CATEGORIES.map((c) => ({ c, n: counts.get(c.id) ?? 0 }))
      .filter((x) => x.n > 0)
      .sort((a, b) => b.n - a.n)
      .slice(0, 6);
  }, [mine]);

  const worstWard = useMemo(() => {
    const rows = WARDS.filter((w) => w.constituencyId === constituency.id).map((w) => ({
      w,
      s: computeStats(mine.filter((i) => i.wardId === w.id)),
    }));
    return rows.sort((a, b) => a.s.resolutionRate - b.s.resolutionRate)[0];
  }, [mine, constituency.id]);

  if (!ready) return <div className="h-96 animate-pulse rounded-[var(--r-lg)] bg-sunk" />;

  const maxCat = Math.max(...byCategory.map((x) => x.n), 1);

  return (
    <div className="space-y-10">
      <SectionHeading
        title="Representative view"
        lead="What the constituency is reporting, which department is sitting on it, and what will appear on the public report card if it stays that way."
      />

      <div className="flex flex-wrap items-end gap-4">
        <div className="w-full max-w-xs">
          <Field label="Constituency" htmlFor="mla-constituency">
            <select
              id="mla-constituency"
              className={inputClass}
              value={constituency.id}
              onChange={(e) => setId(e.target.value)}
            >
              {CONSTITUENCIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <MockTag detail="There is no representative login in this build.">
          Signed in as the MLA office
        </MockTag>
      </div>

      <RepresentativeCard constituency={constituency} stats={stats} />

      <div className="grid grid-cols-2 gap-6 rounded-[var(--r-lg)] border border-line bg-surface p-6 sm:grid-cols-4">
        <Stat value={stats.total} label="Reported this year" />
        <Stat
          value={escalatedToMe.length}
          label="Escalated to your office"
          tone={escalatedToMe.length > 0 ? "bad" : "ok"}
        />
        <Stat value={stats.breached} label="Past the deadline" tone="bad" />
        <Stat value={grade.grade} label="Public grade" tone={grade.grade >= "C" ? "bad" : "ok"} />
      </div>

      {/* ------------------------------------------- department pressure */}
      <section>
        <h2 className="text-xl font-semibold tracking-tight">
          Which department is holding the backlog
        </h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-ink-soft">
          These are the departments the complaints are actually sitting with. It is the list to
          take into a review meeting.
        </p>
        <ul className="mt-5 divide-y divide-line rounded-[var(--r-lg)] border border-line bg-surface">
          {byDepartment.map(({ dept, open, late }) => (
            <li key={dept} className="flex items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink">
                  {DEPARTMENTS[dept as keyof typeof DEPARTMENTS].name}
                </p>
                <p className="text-sm text-ink-soft">{open} open</p>
              </div>
              <Badge tone={late > 0 ? "bad" : "ok"}>{late} past deadline</Badge>
            </li>
          ))}
        </ul>
      </section>

      {/* ----------------------------------------------- what they report */}
      <section>
        <h2 className="text-xl font-semibold tracking-tight">What people report most</h2>
        <ul className="mt-5 space-y-3">
          {byCategory.map(({ c, n }) => (
            <li key={c.id} className="flex items-center gap-4">
              <span className="w-52 shrink-0 truncate text-sm text-ink">{c.label}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-sunk">
                <span
                  className="block h-full rounded-full bg-accent"
                  style={{ width: `${(n / maxCat) * 100}%` }}
                />
              </span>
              <span className="w-10 shrink-0 text-right font-mono text-sm tabular-nums text-ink-soft">
                {n}
              </span>
            </li>
          ))}
        </ul>
        {worstWard ? (
          <p className="mt-6 rounded-[var(--r-md)] border border-warn-line bg-warn-soft px-4 py-3 text-sm leading-relaxed text-warn">
            Ward {worstWard.w.number}, {worstWard.w.name} is the weakest in this constituency, with{" "}
            {worstWard.s.resolved} of {worstWard.s.total} complaints confirmed fixed.
          </p>
        ) : null}
      </section>

      {/* ------------------------------------------------ on your desk */}
      <section>
        <h2 className="text-xl font-semibold tracking-tight">
          Escalated to your office
        </h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-ink-soft">
          Each of these passed three times the window its department is held to. They are already
          visible on the public report card.
        </p>

        {escalatedToMe.length === 0 ? (
          <p className="mt-5 rounded-[var(--r-md)] border border-ok-line bg-ok-soft px-4 py-3 text-sm text-ok">
            Nothing has escalated this far. The departments are clearing complaints before they
            reach you.
          </p>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {escalatedToMe.slice(0, 8).map((issue) => (
              <Card as="li" key={issue.id} className="overflow-hidden">
                <Link href={`/track/${issue.id}`} className="flex gap-4 p-4">
                  <div className="w-20 shrink-0">
                    <Photo
                      src={issue.photo}
                      alt={`Reported: ${issue.title}`}
                      ratio="1 / 1"
                      rounded="md"
                    />
                  </div>
                  <div className="min-w-0">
                    <Badge tone="bad">
                      <Warning size={12} weight="fill" />
                      {DEPARTMENTS[issue.department].shortName}
                    </Badge>
                    <p className="mt-2 font-medium leading-snug text-ink">{issue.title}</p>
                    <p className="mt-1 text-xs text-ink-faint">
                      Filed {formatWhen(issue.filedAt)} ·{" "}
                      {CATEGORY_BY_ID[issue.category].label}
                    </p>
                  </div>
                </Link>
              </Card>
            ))}
          </ul>
        )}
      </section>

      <p
        className={cx(
          "rounded-[var(--r-lg)] border p-5 text-sm leading-relaxed",
          "border-line bg-surface text-ink-soft",
        )}
      >
        Nothing on this page is private. Every number here is the same number a resident sees on
        the{" "}
        <Link href="/scorecard" className="font-medium text-accent underline underline-offset-2">
          public report card
        </Link>
        . A version of this that let an office quietly correct the record before publication would
        defeat the purpose of building it.
      </p>
    </div>
  );
}
