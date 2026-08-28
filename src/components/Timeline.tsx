"use client";

import {
  ArrowBendUpRight,
  Camera,
  CheckCircle,
  FilePlus,
  ArrowUUpLeft,
  Prohibit,
  Siren,
  Trash,
  Wrench,
} from "@phosphor-icons/react/dist/ssr";
import { formatDateTime, formatWhen } from "@/lib/sla";
import type { TimelineEvent } from "@/lib/types";
import { Photo, cx } from "./ui";

const KIND: Record<
  TimelineEvent["kind"],
  { label: string; Icon: typeof FilePlus; tone: "neutral" | "ok" | "warn" | "bad" | "accent" }
> = {
  filed: { label: "Complaint filed", Icon: FilePlus, tone: "accent" },
  routed: { label: "Routed automatically", Icon: ArrowBendUpRight, tone: "neutral" },
  assigned: { label: "Assigned", Icon: ArrowBendUpRight, tone: "neutral" },
  started: { label: "Work started", Icon: Wrench, tone: "warn" },
  "closure-claimed": { label: "Department claims it is fixed", Icon: Camera, tone: "warn" },
  "citizen-accepted": { label: "Confirmed fixed by the citizen", Icon: CheckCircle, tone: "ok" },
  "citizen-rejected": { label: "Citizen rejected the closure", Icon: Prohibit, tone: "bad" },
  escalated: { label: "Escalated", Icon: Siren, tone: "bad" },
  "sla-breached": { label: "Deadline passed", Icon: Siren, tone: "bad" },
  note: { label: "Note", Icon: FilePlus, tone: "neutral" },
  withdrawn: { label: "Taken back by the person who filed it", Icon: Trash, tone: "neutral" },
  restored: { label: "Put back", Icon: ArrowUUpLeft, tone: "accent" },
};

const TONE_CLASS = {
  neutral: "border-line bg-surface text-ink-faint",
  accent: "border-accent-line bg-accent-soft text-accent",
  ok: "border-ok-line bg-ok-soft text-ok",
  warn: "border-warn-line bg-warn-soft text-warn",
  bad: "border-bad-line bg-bad-soft text-bad",
};

/**
 * The full history, including the parts a municipal dashboard would rather
 * summarise. A rejected closure stays on the record permanently; that
 * permanence is the point.
 */
export function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="space-y-0">
      {events.map((event, i) => {
        const meta = KIND[event.kind];
        const last = i === events.length - 1;
        return (
          <li key={`${event.at}-${i}`} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span
                className={cx(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border",
                  TONE_CLASS[meta.tone],
                )}
              >
                <meta.Icon size={16} weight="bold" />
              </span>
              {!last ? <span className="w-0.5 flex-1 bg-line" aria-hidden /> : null}
            </div>

            <div className={cx("min-w-0 flex-1", !last && "pb-6")}>
              <p className="text-sm font-semibold text-ink">{meta.label}</p>
              <p className="mt-0.5 text-xs text-ink-faint">
                <span className="font-medium text-ink-soft">{event.actor}</span>
                {" · "}
                <time dateTime={event.at} title={formatDateTime(event.at)}>
                  {formatWhen(event.at)}
                </time>
              </p>
              {event.note ? (
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{event.note}</p>
              ) : null}
              {event.photo ? (
                <div className="mt-3 max-w-xs">
                  <Photo
                    src={event.photo}
                    alt={`Photograph attached to: ${meta.label.toLowerCase()}`}
                    ratio="4 / 3"
                    rounded="md"
                  />
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
