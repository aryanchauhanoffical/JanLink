"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { SlaClock } from "./SlaClock";

/**
 * A real complaint from the feed, rendered with the real clock component. This
 * is deliberately not a mocked-up picture of a clock: the landing page shows
 * the same element the tracking page uses, running against the same data.
 */
export function LiveClockDemo() {
  const { issues, ready } = useStore();

  const sample = useMemo(
    () => issues.find((i) => i.status === "assigned" || i.status === "in-progress") ?? issues[0],
    [issues],
  );

  if (!ready || !sample) {
    return <div className="h-14 animate-pulse rounded bg-line/60" />;
  }

  return (
    <div>
      <p className="truncate text-sm font-medium text-ink">{sample.title}</p>
      <p className="mt-0.5 truncate text-xs text-ink-faint">{sample.landmark}</p>
      <div className="mt-3">
        <SlaClock issue={sample} />
      </div>
    </div>
  );
}
