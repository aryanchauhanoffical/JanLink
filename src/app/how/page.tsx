import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, DEPARTMENTS, ESCALATION_LADDER } from "@/lib/catalog";
import { formatDuration } from "@/lib/sla";
import { ButtonLink, Card, Page, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "How a photograph becomes a routed complaint with a deadline, an escalation ladder ending at the MLA, and a public record.",
};

export default function HowPage() {
  return (
    <Page width="default" className="py-10 sm:py-14">
      <SectionHeading
        title="How a photograph becomes accountability"
        lead="Four moves, each removing one of the ways a civic complaint currently disappears."
      />

      <div className="mt-12 space-y-14">
        {/* ------------------------------------------------------- one */}
        <section>
          <h2 className="text-xl font-semibold tracking-tight">
            You are never asked which department this is
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">
            On the portals this replaces, the first thing a resident has to do is translate their
            problem into the municipality&rsquo;s filing system: the right portal, the right
            department, the right category code. Guess wrong and the complaint is transferred
            until it expires. Here a model reads the photograph and your sentence, in whatever
            language you typed it, and does that translation instead. You confirm one screen.
          </p>
          <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">
            If the model is unreachable, an on-device keyword pass takes over and the screen tells
            you which one answered. Filing never depends on the network being good.
          </p>
        </section>

        {/* ------------------------------------------------------- two */}
        <section>
          <h2 className="text-xl font-semibold tracking-tight">
            Every category carries a deadline
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">
            The window is attached at the moment of filing and is visible to the resident, the
            officer and the public feed at the same time. Nobody has to ask how long this should
            take.
          </p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-ink-faint">
                  <th scope="col" className="py-2.5 pr-4 font-medium">Problem</th>
                  <th scope="col" className="py-2.5 pr-4 font-medium">Goes to</th>
                  <th scope="col" className="py-2.5 font-medium">Window</th>
                </tr>
              </thead>
              <tbody>
                {CATEGORIES.map((c) => (
                  <tr key={c.id} className="border-b border-line last:border-0">
                    <td className="py-2.5 pr-4 font-medium text-ink">{c.label}</td>
                    <td className="py-2.5 pr-4 text-ink-soft">
                      {DEPARTMENTS[c.department].shortName}
                    </td>
                    <td className="py-2.5 whitespace-nowrap font-mono tabular-nums text-ink-soft">
                      {formatDuration(c.slaHours)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-ink-faint">
            These windows follow the shape of municipal citizen charters rather than quoting any
            one city&rsquo;s.{" "}
            <Link href="/honesty" className="underline underline-offset-2 hover:text-ink">
              Disclosed here
            </Link>
            .
          </p>
        </section>

        {/* ----------------------------------------------------- three */}
        <section>
          <h2 className="text-xl font-semibold tracking-tight">
            Silence moves the complaint upward on its own
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">
            On the systems this replaces, escalation is a second form that most people never
            discover. Here it is a timer, and the whole ladder is printed on the complaint from
            the minute it is filed.
          </p>
          <ol className="mt-6 space-y-4">
            {ESCALATION_LADDER.map((rung) => (
              <li key={rung.level} className="flex gap-4">
                <span className="mt-0.5 w-24 shrink-0 font-mono text-xs tabular-nums text-ink-faint">
                  {rung.atSlaMultiple === 0
                    ? "at once"
                    : `${rung.atSlaMultiple}x window`}
                </span>
                <div>
                  <p className="font-semibold text-ink">{rung.to}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{rung.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ------------------------------------------------------ four */}
        <section>
          <h2 className="text-xl font-semibold tracking-tight">
            The department does not get to decide it is finished
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">
            This is the difference that matters most. A grievance that can be closed with a
            one-line remark and no evidence produces a dashboard full of successes and a street
            that has not changed. Here a closure is a claim: the field team photographs the fix
            from the same spot, and the complaint stays open until the person who reported it
            accepts that photograph. Reject it and the complaint escalates immediately, without
            the clock restarting.
          </p>
          <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">
            A rejected closure stays on the record permanently, and it is counted separately on
            the report card as &ldquo;closed without fixing&rdquo;. That number is the one a
            municipal corporation would least like to publish, which is a good sign it is the
            right one to measure.
          </p>
        </section>

        <Card className="border-accent-line bg-accent-soft p-6">
          <p className="text-lg font-semibold text-ink">
            The point of all four is the last screen
          </p>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink-soft">
            One page per constituency saying how much of what people reported was actually put
            right, next to the face and the ballot symbol of the person the ward elected to see
            that it was.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href="/scorecard">Open a report card</ButtonLink>
            <ButtonLink href="/report" variant="secondary">
              File a complaint
            </ButtonLink>
          </div>
        </Card>

        {/* The page that explains how it works is exactly where somebody starts
            wondering how much of it is real, so answer that here rather than
            making them hunt through the footer for it. */}
        <section className="border-t border-line pt-8">
          <h2 className="text-xl font-semibold tracking-tight">
            How much of this actually works?
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">
            The triage, the clock, the escalation ladder, the proof-of-closure rule and every number
            on the report card are real and running. The complaints, the identities, the officers
            and the politicians are not. We would rather you knew which was which before you judged
            any of it.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href="/honesty" variant="secondary">
              What is real and what is mocked
            </ButtonLink>
            <ButtonLink href="/scope" variant="ghost">
              What a real deployment still needs
            </ButtonLink>
          </div>
        </section>
      </div>
    </Page>
  );
}
