import Link from "next/link";
import {
  ArrowRight,
  CameraPlus,
  ClockCountdown,
  SealCheck,
  ShieldWarning,
} from "@phosphor-icons/react/dist/ssr";
import { PHOTOS } from "@/lib/photos";
import { CONSTITUENCIES, CONSTITUENCY_BY_ID } from "@/lib/geo";
import { PARTIES } from "@/lib/parties";
import { ESCALATION_LADDER } from "@/lib/catalog";
import { BallotSymbol } from "@/components/PartySymbol";
import { Portrait } from "@/components/RepresentativeCard";
import { LeagueTable } from "@/components/LeagueTable";
import { LiveClockDemo } from "@/components/LiveClockDemo";
import {
  Badge,
  ButtonLink,
  Card,
  MockTag,
  Page,
  Photo,
  SectionHeading,
} from "@/components/ui";

export default function Home() {
  const narela = CONSTITUENCY_BY_ID["narela"];

  return (
    <>
      {/* ------------------------------------------------------------ hero */}
      <section className="border-b border-line bg-surface">
        <Page width="wide" className="grid gap-10 pt-12 pb-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:pt-20">
          <div>
            <h1 className="text-4xl font-semibold leading-[1.06] tracking-tight text-balance sm:text-5xl lg:text-[3.25rem]">
              Somebody is answerable for your street.
            </h1>
            <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-ink-soft text-pretty">
              You have never seen their face. One photo files the complaint, starts a public clock,
              and adds to their record.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/report" size="lg">
                <CameraPlus size={20} weight="bold" />
                Report a problem
              </ButtonLink>
              <ButtonLink href="/scorecard" size="lg" variant="secondary">
                See a ward&rsquo;s record
                <ArrowRight size={18} weight="bold" />
              </ButtonLink>
            </div>
          </div>

          <div className="relative">
            <Photo
              src={PHOTOS.garbageTemple.url}
              alt="Household waste piled on an open plot beside a street"
              ratio="4 / 3"
              priority
            />
          </div>
        </Page>
      </section>

      {/* ------------------------------------------------- the ballot moment */}
      <section className="border-b border-line py-16 sm:py-20">
        <Page width="wide">
          <SectionHeading
            title="You did not vote for a party. You voted for a person, and then you forgot their name."
            lead="On the ballot unit you press a button next to a symbol. The symbol is what you remember. The person it elects is the one who is supposed to answer for whether your drain is cleared, and most people could not pick them out of a queue."
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <Card className="p-5">
              <p className="text-sm font-medium text-ink-faint">What you saw</p>
              <div className="mt-4 space-y-2.5">
                {(["nvm", "jsd", "plp"] as const).map((p) => (
                  <div
                    key={p}
                    className="flex items-center gap-3 rounded-[var(--r-sm)] border border-line bg-sunk px-3 py-2"
                  >
                    <BallotSymbol party={p} size={18} />
                    <span className="text-sm font-medium text-ink">{PARTIES[p].name}</span>
                    <span className="ml-auto block h-4 w-4 rounded-full border-2 border-line-strong" />
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-ink-faint">
                Invented parties and symbols. Explained on the disclosure page.
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-sm font-medium text-ink-faint">Who that elected</p>
              <div className="mt-4 flex items-center gap-3">
                <Portrait
                  seed={narela.representative.photoSeed}
                  name={narela.representative.name}
                  size={56}
                />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">
                    {narela.representative.name}
                  </p>
                  <p className="text-sm text-ink-soft">MLA, {narela.name}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                Answerable for {narela.wards.length} wards and roughly 1.4 lakh residents, through
                the {narela.municipalBody}.
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-sm font-medium text-ink-faint">What their wards look like</p>
              <div className="mt-4">
                <LeagueTable limit={4} compact />
              </div>
              <Link
                href="/scorecard"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent underline-offset-4 hover:underline"
              >
                Open the full report card
                <ArrowRight size={15} weight="bold" />
              </Link>
            </Card>
          </div>
        </Page>
      </section>

      {/* --------------------------------------- what already exists, honestly */}
      <section className="border-b border-line bg-surface py-16 sm:py-20">
        <Page width="wide" className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <SectionHeading
            title="The government already built the apps. That is not the problem."
            lead="The Swachhata app takes a photo complaint. CPGRAMS takes a written grievance. Both exist, both work in the sense that a ticket goes in. What is missing sits after that."
          />

          <ul className="space-y-4">
            {[
              {
                Icon: ShieldWarning,
                title: "Disposed is not the same as fixed",
                body: "A grievance can be closed with a one-line remark and no proof, and the citizen has no standing to disagree. The dashboard counts it as a success either way.",
              },
              {
                Icon: ClockCountdown,
                title: "The citizen has to know the plumbing",
                body: "Which portal, which ministry, which department, which category name. Guess wrong and the complaint is transferred until it expires quietly.",
              },
              {
                Icon: SealCheck,
                title: "Nothing accumulates into a record",
                body: "Ten thousand complaints in a constituency produce ten thousand tickets and no public fact anyone can carry into an election.",
              },
            ].map(({ Icon, title, body }) => (
              <li key={title} className="flex gap-4 border-b border-line pb-4 last:border-0">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--r-sm)] bg-accent-soft text-accent">
                  <Icon size={20} weight="bold" />
                </span>
                <div>
                  <p className="font-semibold text-ink">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </Page>
      </section>

      {/* ------------------------------------------------------ the mechanism */}
      <section className="border-b border-line py-16 sm:py-20">
        <Page width="wide">
          <SectionHeading
            title="What we changed"
            lead="Four things, each of which removes a way for a complaint to disappear."
          />

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            <Card className="p-6 lg:col-span-2">
              <p className="font-semibold text-ink">The citizen never picks a department</p>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-soft">
                The photo and a sentence in any language are enough. A model reads them, names the
                problem, picks the municipal department that owns it, and attaches the service
                window that department is held to. The citizen confirms or corrects one screen.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Badge tone="accent">Photo in</Badge>
                <ArrowRight size={14} className="text-ink-faint" />
                <Badge tone="neutral">Solid Waste Management</Badge>
                <ArrowRight size={14} className="text-ink-faint" />
                <Badge tone="warn">24 hour window</Badge>
              </div>
            </Card>

            <Card className="overflow-hidden">
              <div className="p-6 pb-4">
                <p className="font-semibold text-ink">The clock is public</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  It runs on the complaint page, the ward feed and the officer&rsquo;s queue at the
                  same time.
                </p>
              </div>
              <div className="border-t border-line bg-sunk p-6">
                <LiveClockDemo />
              </div>
            </Card>

            <Card className="p-6">
              <p className="font-semibold text-ink">Closure needs proof, and your agreement</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                The field team closes with a photograph from the same spot. Nothing counts as
                resolved until the person who reported it accepts that photo. Reject it and the
                complaint escalates without restarting the clock.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <div>
                  <Photo
                    src={PHOTOS.binOverflow.url}
                    alt="Overflowing street bin before collection"
                    ratio="1 / 1"
                    rounded="md"
                  />
                  <p className="mt-1.5 text-xs text-ink-faint">Reported</p>
                </div>
                <div>
                  <Photo
                    src={PHOTOS.cleanedStreet.url}
                    alt="The same kind of street after municipal cleaning"
                    ratio="1 / 1"
                    rounded="md"
                  />
                  <p className="mt-1.5 text-xs text-ink-faint">Closure proof</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 lg:col-span-2">
              <p className="font-semibold text-ink">Silence escalates on its own</p>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-soft">
                Escalation is not a form the citizen has to discover. It is a timer, and every rung
                is visible from the moment the complaint is filed.
              </p>
              <ol className="mt-5 space-y-0">
                {ESCALATION_LADDER.map((rung, i) => (
                  <li
                    key={rung.level}
                    className="flex items-baseline gap-4 border-l-2 border-line py-2 pl-4"
                  >
                    <span className="font-mono text-xs tabular-nums text-ink-faint">
                      {rung.atSlaMultiple === 0 ? "at once" : `${rung.atSlaMultiple}x window`}
                    </span>
                    <span
                      className={
                        i === ESCALATION_LADDER.length - 1
                          ? "text-sm font-semibold text-bad"
                          : "text-sm font-medium text-ink"
                      }
                    >
                      {rung.to}
                    </span>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </Page>
      </section>

      {/* ------------------------------------------------------- report cards */}
      <section className="border-b border-line bg-surface py-16 sm:py-20">
        <Page width="wide">
          <SectionHeading
            title="At the end of five years, this is the thing to hand a voter"
            lead="Not a dashboard. One page per constituency, in plain language, saying how much of what people reported actually got fixed and how much was closed without being fixed."
          />
          <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            <Card className="overflow-hidden p-1">
              <LeagueTable />
            </Card>
            <div className="space-y-4">
              {CONSTITUENCIES.slice(0, 1).map((c) => (
                <Card key={c.id} className="p-5">
                  <div className="flex items-center gap-3">
                    <Portrait
                      seed={c.representative.photoSeed}
                      name={c.representative.name}
                      size={52}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-ink">{c.representative.name}</p>
                      <p className="text-sm text-ink-soft">
                        {PARTIES[c.representative.party].name}
                      </p>
                    </div>
                    <BallotSymbol party={c.representative.party} size={22} />
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                    Every complaint in this constituency that passed three times its promised
                    window is listed on this person&rsquo;s page, with the photograph, the date and
                    the department that held it.
                  </p>
                  <MockTag detail="Fictional representative, fictional party, synthetic complaint record.">
                    Fictional person and party
                  </MockTag>
                </Card>
              ))}
              <ButtonLink href="/scorecard" variant="secondary" full size="lg">
                Open the report card
                <ArrowRight size={18} weight="bold" />
              </ButtonLink>
            </div>
          </div>
        </Page>
      </section>

      {/* -------------------------------------------------------------- close */}
      <section className="py-16 sm:py-20">
        <Page width="wide" className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h2 className="max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl text-balance">
              Try the whole journey. It takes about ninety seconds.
            </h2>
            <p className="mt-3 max-w-xl leading-relaxed text-ink-soft">
              File a complaint, watch it get routed and timed, then open the same complaint as the
              municipal officer and try to close it without proof.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/report" size="lg">
              Start as a citizen
            </ButtonLink>
            <ButtonLink href="/officer" size="lg" variant="secondary">
              Open the officer view
            </ButtonLink>
          </div>
        </Page>
      </section>
    </>
  );
}
