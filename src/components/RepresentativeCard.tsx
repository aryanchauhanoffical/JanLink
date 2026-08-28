import Link from "next/link";
import type { Constituency } from "@/lib/types";
import { PARTIES, portraitUrl } from "@/lib/parties";
import { gradeFor, type WardStats } from "@/lib/sla";
import { BallotSymbol } from "./PartySymbol";
import { Badge, Card, MockTag, cx } from "./ui";

/**
 * The card the whole product is arranged around.
 *
 * A citizen can name the Prime Minister and cannot name the person who is
 * answerable for whether their street gets swept. That asymmetry is the
 * problem. So the representative is not a footnote on a settings page here:
 * they appear on the complaint, on the feed, and on the report card, next to
 * the number of complaints in their constituency that nobody answered.
 */
export function RepresentativeCard({
  constituency,
  stats,
  variant = "full",
  className,
}: {
  constituency: Constituency;
  stats?: WardStats;
  variant?: "full" | "compact";
  className?: string;
}) {
  const rep = constituency.representative;
  const party = PARTIES[rep.party];
  const grade = stats ? gradeFor(stats) : null;

  if (variant === "compact") {
    return (
      <div className={cx("flex items-center gap-3", className)}>
        <Portrait seed={rep.photoSeed} name={rep.name} size={44} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{rep.name}</p>
          <p className="truncate text-xs text-ink-soft">
            {party.abbr} · MLA, {constituency.name}
          </p>
        </div>
        <BallotSymbol party={rep.party} size={20} className="ml-auto" />
      </div>
    );
  }

  return (
    <Card className={cx("overflow-hidden", className)}>
      <div className="border-b border-line bg-accent-soft px-5 py-3">
        <p className="text-sm font-semibold text-accent">
          Answerable for {constituency.name}
        </p>
      </div>

      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start">
        <Portrait seed={rep.photoSeed} name={rep.name} size={96} />

        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-semibold tracking-tight text-ink">{rep.name}</h3>
          <p className="mt-0.5 text-sm text-ink-soft">{rep.nameHi}</p>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <BallotSymbol party={rep.party} size={22} />
            <div>
              <p className="text-sm font-medium text-ink">{party.name}</p>
              <p className="text-xs text-ink-faint">
                Ballot symbol: {party.symbolLabel}
              </p>
            </div>
          </div>

          <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-ink-faint">MLA since</dt>
              <dd className="font-medium text-ink">{rep.since}</dd>
            </div>
            <div>
              <dt className="text-ink-faint">Municipal body</dt>
              <dd className="font-medium text-ink">{constituency.municipalBody}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-ink-faint">Constituency office</dt>
              <dd className="font-medium text-ink">{rep.officeAddress}</dd>
            </div>
          </dl>

          <p className="mt-4 flex flex-wrap items-center gap-2 text-xs text-ink-faint">
            <MockTag detail="Fictional representative and fictional party. See the disclosure page.">
              Fictional person
            </MockTag>
            <Link href="/honesty" className="underline underline-offset-2 hover:text-ink">
              why
            </Link>
          </p>
        </div>

        {grade && stats ? (
          <div className="shrink-0 rounded-[var(--r-md)] border border-line bg-sunk px-5 py-4 text-center sm:w-40">
            <div
              className={cx(
                "font-mono text-5xl font-semibold leading-none",
                grade.grade === "A" || grade.grade === "B"
                  ? "text-ok"
                  : grade.grade === "C"
                    ? "text-warn"
                    : "text-bad",
              )}
            >
              {grade.grade}
            </div>
            <p className="mt-2 text-xs font-medium text-ink">{grade.verdict}</p>
            <p className="mt-2 text-xs text-ink-faint">
              {stats.resolved} of {stats.total} fixed
            </p>
          </div>
        ) : null}
      </div>

      {stats && stats.breached > 0 ? (
        <div className="border-t border-line px-5 py-3">
          <Badge tone="bad">
            {stats.breached} complaint{stats.breached === 1 ? "" : "s"} past the deadline in this
            constituency
          </Badge>
        </div>
      ) : null}
    </Card>
  );
}

export function Portrait({
  seed,
  name,
  size = 64,
}: {
  seed: string;
  name: string;
  size?: number;
}) {
  return (
    <div
      className="shrink-0 overflow-hidden rounded-full border border-line bg-sunk"
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={portraitUrl(seed)}
        alt={`Illustrated portrait of ${name}`}
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />
    </div>
  );
}
