import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Card, Page, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "Future scope",
  description:
    "What this MVP deliberately does not do yet: identity verification, municipal system integration, notifications, and fraud handling, with what each would take.",
};

type Effort = "Needs a partner" | "Weeks of work" | "Policy decision first";

const ITEMS: {
  title: string;
  why: string;
  plan: string;
  effort: Effort;
}[] = [
  {
    title: "Aadhaar or DigiLocker verification",
    why: "One resident, one voice. Without an identity check, a ward's report card can be inflated by anyone with a script, and the whole accountability argument collapses the moment somebody notices.",
    plan: "Aadhaar e-KYC is not something a prototype may touch: access runs through a licensed AUA or KUA under UIDAI regulation, and this build has no such licence and no business asking anyone for an Aadhaar number. The realistic route is DigiLocker's OAuth flow for address proof, or a verified mobile number tied to the electoral roll through the ULB. We would keep only a one-way hash of the identifier and the ward, never the number itself. That is a partnership and a compliance exercise, not a sprint.",
    effort: "Needs a partner",
  },
  {
    title: "Filing into the real municipal system",
    why: "A complaint that stops inside our app is a nicer version of shouting. It has to arrive in the queue an officer is already paid to clear.",
    plan: "Write into the ULB's existing grievance system so JanLink is a better front door rather than a competing back office, and mirror to CPGRAMS where the department falls under it. Most corporations have some integration surface; where none exists, a signed daily export the ULB ingests is a workable first step. The clock and the escalation ladder stay on our side, because that is the part the existing systems do not do.",
    effort: "Needs a partner",
  },
  {
    title: "Real location, not a ward dropdown",
    why: "Field teams need to find the spot, and a complaint counted against the wrong ward is worse than no complaint.",
    plan: "Read EXIF coordinates from the photograph, fall back to device GPS, and match the point against the corporation's ward boundary shapefile. Show the resident what we inferred and let them correct it, because boundary data in Indian cities is uneven and being confidently wrong is the failure mode to avoid.",
    effort: "Weeks of work",
  },
  {
    title: "SMS and WhatsApp updates",
    why: "The people worst served by the current system are the least likely to reopen a website to check a status.",
    plan: "Status changes over SMS through a registered sender ID, and a WhatsApp Business flow that can accept a photograph and a voice note as the whole complaint. Voice matters more than it looks: for a resident who cannot read comfortably, dictation is the difference between filing and not filing.",
    effort: "Weeks of work",
  },
  {
    title: "Stopping abuse of the record",
    why: "Anything that affects how a ward looks before an election will be gamed, by both sides.",
    plan: "Cluster near-duplicate reports by location and time so ten neighbours reporting one drain is one complaint with ten voices, not ten complaints. Rate-limit per verified identity. Compare the closure photograph against the original for scene similarity, and flag closures that are photographed from somewhere else. Watch withdrawals: a citizen taking back their own complaint is normal and necessary, but a ward whose withdrawal rate jumps before an election is a ward where somebody is being leaned on, and that pattern should be visible rather than silently absorbed. Publish the moderation rules, because an unexplained takedown is indistinguishable from a cover-up.",
    effort: "Weeks of work",
  },
  {
    title: "Data protection",
    why: "A photograph of a street outside somebody's house, tied to a phone number and a ward, is personal data under the DPD Act.",
    plan: "Collect the minimum, blur faces and number plates on upload, keep the complainant's identity off the public feed by default, set a retention period for closed complaints, and give residents an export and a deletion path. A civic accountability tool that is careless with the complainant is not one.",
    effort: "Policy decision first",
  },
  {
    title: "Running offline",
    why: "The places with the worst sanitation often have the worst connectivity, and a complaint that fails to send at the roadside is usually never filed at all.",
    plan: "Queue complaints in the browser and sync when a connection returns, cache the ward feed for offline reading, and keep the on-device classifier as the path that works with no network at all. Most of the plumbing for this is already here.",
    effort: "Weeks of work",
  },
  {
    title: "Whether a report card should exist at all",
    why: "Publishing a grade next to an elected representative's face is a real intervention, and it deserves more than a hackathon's confidence.",
    plan: "An MLA does not directly control a sanitation crew, so a naive grade can blame the wrong office. The version worth deploying separates what the corporation owed from what the representative escalated, gives the office a documented right of reply on the public page, and freezes the record during an election period so it cannot be weaponised as a campaign asset. Those are decisions to make with an election commission and a municipal body in the room, not alone.",
    effort: "Policy decision first",
  },
];

const TONE: Record<Effort, "neutral" | "warn" | "bad"> = {
  "Weeks of work": "neutral",
  "Needs a partner": "warn",
  "Policy decision first": "bad",
};

export default function ScopePage() {
  return (
    <Page width="default" className="py-10 sm:py-14">
      <SectionHeading
        title="What this MVP does not do yet"
        lead="This is a prototype built to a deadline, and some of what a real deployment needs cannot honestly be faked in a browser. Each item below is something we chose not to pretend to have."
      />

      <div className="mt-10 space-y-5">
        {ITEMS.map((item) => (
          <Card key={item.title} className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h2 className="text-lg font-semibold tracking-tight text-ink">{item.title}</h2>
              <Badge tone={TONE[item.effort]}>{item.effort}</Badge>
            </div>
            <p className="mt-3 text-sm font-medium text-ink">Why it matters</p>
            <p className="mt-1 leading-relaxed text-ink-soft">{item.why}</p>
            <p className="mt-4 text-sm font-medium text-ink">How we would do it</p>
            <p className="mt-1 leading-relaxed text-ink-soft">{item.plan}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-10 border-accent-line bg-accent-soft p-6">
        <p className="leading-relaxed text-ink">
          Everything on this page is absent from the build on purpose. What is present is listed,
          just as plainly, on the{" "}
          <Link href="/honesty" className="font-medium text-accent underline underline-offset-2">
            disclosure page
          </Link>
          .
        </p>
      </Card>
    </Page>
  );
}
