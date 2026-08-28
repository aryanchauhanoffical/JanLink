"use client";

import { CATEGORY_BY_ID } from "@/lib/catalog";
import { useNow } from "@/lib/clock";
import { formatDuration, readSla } from "@/lib/sla";
import type { Issue } from "@/lib/types";
import { cx } from "./ui";

/**
 * The service window, as a countdown rather than a due date.
 *
 * "Due 14 Aug, 6:00 PM" asks the reader to do arithmetic. "9 hours left" does
 * not, and it is the same fact. The meter ticks once a minute so a reviewer
 * watching the page can see it is a live clock and not a static badge.
 */
export function SlaClock({
  issue,
  size = "md",
  showWindow = true,
}: {
  issue: Issue;
  size?: "sm" | "md";
  showWindow?: boolean;
}) {
  const now = useNow();

  // Render a stable shell until the client clock is available, so the server
  // and client markup agree and the layout does not shift.
  if (!now) {
    return <div className={cx("h-9 w-full animate-pulse rounded bg-sunk", size === "sm" && "h-7")} />;
  }

  const sla = readSla(issue, now);
  const def = CATEGORY_BY_ID[issue.category];

  const tone =
    sla.state === "closed"
      ? { text: "text-ok", bar: "bg-ok", track: "bg-ok-soft" }
      : sla.state === "breached"
        ? { text: "text-bad", bar: "bg-bad", track: "bg-bad-soft" }
        : sla.state === "due-soon"
          ? { text: "text-warn", bar: "bg-warn", track: "bg-warn-soft" }
          : { text: "text-accent", bar: "bg-accent", track: "bg-accent-soft" };

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className={cx("font-medium tabular-nums", tone.text, size === "sm" ? "text-xs" : "text-sm")}>
          {sla.state === "closed" ? "Closed" : sla.label}
        </span>
        {showWindow ? (
          <span className={cx("text-ink-faint", size === "sm" ? "text-[11px]" : "text-xs")}>
            {formatDuration(def.slaHours)} window
          </span>
        ) : null}
      </div>
      <div
        className={cx("mt-1.5 overflow-hidden rounded-full", tone.track, size === "sm" ? "h-1" : "h-1.5")}
        role="progressbar"
        aria-valuenow={Math.round(sla.consumed * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Share of the promised window used"
      >
        <div
          className={cx("h-full rounded-full transition-[width] duration-700", tone.bar)}
          style={{ width: `${Math.max(3, sla.consumed * 100)}%` }}
        />
      </div>
    </div>
  );
}
