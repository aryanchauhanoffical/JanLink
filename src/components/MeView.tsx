"use client";

import { useMemo, useState } from "react";
import { CONSTITUENCY_BY_ID, WARD_BY_ID } from "@/lib/geo";
import { computeStats } from "@/lib/sla";
import { useStore } from "@/lib/store";
import { isPublic } from "@/lib/withdraw";
import { IssueCard } from "./IssueCard";
import { RepresentativeCard } from "./RepresentativeCard";
import {
  Button,
  ButtonLink,
  Card,
  EmptyState,
  SectionHeading,
  Stat,
} from "./ui";

export function MeView() {
  const { issues, session, ready, signOut, resetDemo } = useStore();
  const [confirmReset, setConfirmReset] = useState(false);

  const mine = useMemo(() => issues.filter((i) => i.reportedByYou), [issues]);
  // Withdrawn complaints are still yours and still visible here. They are just
  // no longer counted, by you or against anyone. See lib/withdraw.ts.
  const active = useMemo(() => mine.filter(isPublic), [mine]);
  const withdrawn = useMemo(() => mine.filter((i) => !isPublic(i)), [mine]);

  if (!ready) return <div className="h-96 animate-pulse rounded-[var(--r-lg)] bg-sunk" />;

  if (!session) {
    return (
      <EmptyState
        title="You are not signed in"
        body="Pick an area and you can file a complaint and follow it through."
        action={<ButtonLink href="/report">Report a problem</ButtonLink>}
      />
    );
  }

  const ward = WARD_BY_ID[session.wardId];
  const constituency = CONSTITUENCY_BY_ID[session.constituencyId];
  const stats = computeStats(issues.filter((i) => i.constituencyId === constituency.id));

  return (
    <div className="space-y-10">
      <SectionHeading
        title="My complaints"
        lead={`Signed in as ${session.name}, Ward ${ward?.number}, ${ward?.name}.`}
      />

      <div className="grid grid-cols-3 gap-6 rounded-[var(--r-lg)] border border-line bg-surface p-5">
        <Stat
          value={active.length}
          label="You filed"
          sub={withdrawn.length ? `${withdrawn.length} withdrawn` : undefined}
        />
        <Stat
          value={active.filter((i) => i.status === "resolved").length}
          label="Confirmed fixed"
          tone="ok"
        />
        <Stat
          value={active.filter((i) => i.status === "resolved-claimed").length}
          label="Waiting on you"
          tone="warn"
        />
      </div>

      {active.length === 0 ? (
        <EmptyState
          title="You have not filed anything yet"
          body="Complaints you file here are kept in this browser only, so this list starts empty for every reviewer."
          action={<ButtonLink href="/report">Report a problem</ButtonLink>}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {active.map((issue) => (
            <IssueCard key={issue.id} issue={issue} showWard />
          ))}
        </ul>
      )}

      {withdrawn.length ? (
        <div>
          <h2 className="font-semibold text-ink">Withdrawn</h2>
          <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-ink-soft">
            Complaints you took back. They are off the ward feed and count neither for nor against
            the department, but they stay here, and the record of the withdrawal stays on each one.
            Open any of them to put it back.
          </p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {withdrawn.map((issue) => (
              <IssueCard key={issue.id} issue={issue} showWard />
            ))}
          </ul>
        </div>
      ) : null}

      {constituency ? (
        <div>
          <h2 className="mb-3 font-semibold text-ink">Answerable for your area</h2>
          <RepresentativeCard constituency={constituency} stats={stats} />
        </div>
      ) : null}

      <Card className="p-5">
        <h2 className="font-semibold text-ink">This device</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
          Everything you have filed, upvoted, accepted or rejected is stored in this browser and
          nowhere else. Resetting puts the demonstration back to how another reviewer would first
          see it.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="secondary" onClick={signOut}>
            Sign out
          </Button>
          {confirmReset ? (
            <>
              <Button variant="danger" onClick={resetDemo}>
                Yes, wipe everything on this device
              </Button>
              <Button variant="ghost" onClick={() => setConfirmReset(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <Button variant="ghost" onClick={() => setConfirmReset(true)}>
              Reset the demonstration
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
