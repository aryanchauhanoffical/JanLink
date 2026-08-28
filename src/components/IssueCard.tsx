"use client";

import Link from "next/link";
import { ArrowUp, UsersThree, Warning } from "@phosphor-icons/react/dist/ssr";
import { CATEGORY_BY_ID, DEPARTMENTS } from "@/lib/catalog";
import { WARD_BY_ID } from "@/lib/geo";
import { STATUS_META, formatWhen } from "@/lib/sla";
import { useStore } from "@/lib/store";
import type { Issue } from "@/lib/types";
import { SlaClock } from "./SlaClock";
import { Badge, Card, Photo, cx } from "./ui";

export function IssueCard({ issue, showWard }: { issue: Issue; showWard?: boolean }) {
  const { toggleUpvote } = useStore();
  const def = CATEGORY_BY_ID[issue.category];
  const meta = STATUS_META[issue.status];
  const ward = WARD_BY_ID[issue.wardId];

  return (
    <Card as="li" className="overflow-hidden">
      <Link href={`/track/${issue.id}`} className="block">
        {issue.photo ? (
          <Photo
            src={issue.photo}
            alt={`Photograph filed with the complaint: ${issue.title}`}
            ratio="16 / 10"
            rounded="none"
          />
        ) : null}
      </Link>

      <div className="p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone={meta.tone}>{meta.label}</Badge>
          {issue.escalation >= 3 ? (
            <Badge tone="bad">
              <Warning size={12} weight="fill" />
              With the MLA office
            </Badge>
          ) : null}
          {issue.reportedByYou ? <Badge tone="accent">Yours</Badge> : null}
        </div>

        <h3 className="mt-2.5 font-semibold leading-snug text-ink">
          <Link href={`/track/${issue.id}`} className="underline-offset-4 hover:underline">
            {issue.title}
          </Link>
        </h3>

        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-soft">
          {issue.landmark}
        </p>

        <p className="mt-2 text-xs text-ink-faint">
          {DEPARTMENTS[issue.department].shortName}
          {" · "}
          {formatWhen(issue.filedAt)}
          {showWard && ward ? ` · Ward ${ward.number}` : ""}
        </p>

        <div className="mt-4">
          <SlaClock issue={issue} size="sm" showWindow={false} />
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-line pt-3">
          <button
            onClick={() => toggleUpvote(issue.id)}
            aria-pressed={issue.upvotedByYou}
            aria-label={`This affects me too. ${issue.upvotes} people so far.`}
            className={cx(
              "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors",
              issue.upvotedByYou
                ? "border-accent bg-accent text-accent-on"
                : "border-line-strong bg-surface text-ink-soft hover:border-accent hover:text-accent",
            )}
          >
            <ArrowUp size={14} weight="bold" />
            <span className="font-mono tabular-nums">{issue.upvotes}</span>
          </button>

          {issue.mergedReports ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-ink-faint">
              <UsersThree size={14} />
              {issue.mergedReports} merged
            </span>
          ) : null}

          <span className="ml-auto font-mono text-[11px] text-ink-faint">{def.label}</span>
        </div>
      </div>
    </Card>
  );
}
