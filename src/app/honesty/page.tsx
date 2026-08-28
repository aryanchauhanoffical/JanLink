import type { Metadata } from "next";
import Link from "next/link";
import { PHOTO_CREDITS } from "@/lib/photos";
import { Card, Page, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "What is real and what is mocked",
  description:
    "A complete disclosure of what works in this prototype, what is simulated, where the data came from, and why the representatives are fictional.",
};

const REAL: { title: string; body: string }[] = [
  {
    title: "The triage",
    body: "The photograph and your sentence are genuinely sent to an OpenAI model, which picks the category, the municipal department and the severity. If the key is missing or the call fails, an on-device keyword classifier takes over and the screen says which one answered.",
  },
  {
    title: "The clock and the ladder",
    body: "Service windows, the countdown, and automatic escalation through zonal officer, commissioner and MLA office are all really computed from the time a complaint was filed. Leave the page open and the timers move.",
  },
  {
    title: "Closure needs proof",
    body: "In the officer view you cannot close a complaint in a proof-required category without attaching a photograph. The resident then sees it beside their own and can reject it, which escalates the complaint without restarting the clock.",
  },
  {
    title: "Dictation",
    body: "The microphone is real. On Chrome, Edge and recent Safari your browser transcribes it itself and the audio never leaves your phone. On Firefox and browsers without speech recognition, the clip is sent to an OpenAI transcription model and is not stored anywhere. The screen tells you which of the two is running before you press it.",
  },
  {
    title: "Withdrawing a complaint",
    body: "You can take back a complaint you filed, and it genuinely leaves the ward feed and the report card. It is not a delete: the withdrawal and your reason stay on that complaint's record, and the button disappears once a department claims a fix, so withdrawing can never be a way to erase a closure nobody has checked.",
  },
  {
    title: "The report card arithmetic",
    body: "Grades, resolution rates, median time to fix and the count of rejected closures are computed from the complaint records in front of you, not typed in.",
  },
  {
    title: "The whole citizen journey",
    body: "File, track, receive a claimed closure, accept or reject it, and watch it escalate. All of it works, in English and Hindi, on a phone.",
  },
];

const MOCKED: { title: string; body: string }[] = [
  {
    title: "Every complaint in the feed",
    body: "Around 540 synthetic complaints generated from a fixed seed, plus 24 written by hand to carry the four outcomes that matter. No real person filed any of them.",
  },
  {
    title: "Identity and OTP",
    body: "No message is sent and nothing is verified. You pick a ward and you are in. Real identity is the largest piece of unbuilt work and it has its own page.",
  },
  {
    title: "Location",
    body: "The ward comes from the one you selected, not from GPS or a ward boundary lookup. A real build would read coordinates from the photograph's metadata and match them against the municipal ward shapefile.",
  },
  {
    title: "Officers and departments",
    body: "Department names and the shape of the escalation chain follow how a municipal corporation is actually organised. The named officers are invented and there is no officer login.",
  },
  {
    title: "Storage",
    body: "Anything you file lives in your own browser. Nothing is sent to a municipal body, nothing is stored on a server, and a complaint you file will not appear on anyone else's screen.",
  },
  {
    title: "Hindi covers the journey, not the whole site",
    body: "The parts a resident uses are translated: navigation, sign-in, the reporting flow and the complaint screens. The pitch and disclosure pages, including this one, are English only. That is a real gap rather than a design decision, and listing it here seemed better than letting the language toggle imply more than it does.",
  },
  {
    title: "Service windows",
    body: "The hours attached to each category are a reasonable synthesis of the shape of municipal citizen charters and Swachhata grievance windows, which run from same-day for putrescible waste to days for civil works. They are not a quotation of any one city's charter.",
  },
];

export default function HonestyPage() {
  return (
    <Page width="default" className="py-10 sm:py-14">
      <SectionHeading
        title="What is real and what is mocked"
        lead="A prototype that overstates itself is worse than one that does less. This page is the complete account, and it is linked from the header of every screen."
      />

      <div className="mt-12 space-y-12">
        <section>
          <h2 className="text-xl font-semibold tracking-tight text-ok">
            This actually works
          </h2>
          <ul className="mt-5 divide-y divide-line rounded-[var(--r-lg)] border border-ok-line bg-surface">
            {REAL.map((x) => (
              <li key={x.title} className="p-5">
                <p className="font-semibold text-ink">{x.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{x.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold tracking-tight text-warn">
            This is simulated
          </h2>
          <ul className="mt-5 divide-y divide-line rounded-[var(--r-lg)] border border-warn-line bg-surface">
            {MOCKED.map((x) => (
              <li key={x.title} className="p-5">
                <p className="font-semibold text-ink">{x.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{x.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-ink-soft">
            What it would take to make each of these real is set out on the{" "}
            <Link href="/scope" className="font-medium text-accent underline underline-offset-2">
              future scope page
            </Link>
            .
          </p>
        </section>

        {/* ------------------------------------------------ the hard one */}
        <section>
          <h2 className="text-xl font-semibold tracking-tight">
            Why the politicians here are invented
          </h2>
          <Card className="mt-5 p-6">
            <p className="leading-relaxed text-ink-soft">
              This product argues that a representative should be shown a record of what their
              constituency reported and what was left unfixed. Demonstrating that argument means
              putting a face next to a failing grade.
            </p>
            <p className="mt-4 leading-relaxed text-ink-soft">
              We are not willing to put a real politician&rsquo;s face next to a grade we made up.
              Synthetic complaint data attached to a real name and a real party symbol is not a
              demo, it is a smear that happens to be rendered in a browser. So every
              representative, every party and every ballot symbol on this site is invented, and
              the party symbols are drawn rather than borrowed.
            </p>
            <p className="mt-4 leading-relaxed text-ink-soft">
              The geography is real, because that part costs nobody anything: Bhopal&rsquo;s seven
              assembly constituencies and the locality names are genuine. Ward numbers, ward
              boundaries and the mapping from PIN codes to wards are approximations.
            </p>
            <p className="mt-4 leading-relaxed text-ink-soft">
              A deployed version would carry real names, because the record would be real too.
              That is a different thing from what is on this screen.
            </p>
          </Card>
        </section>

        {/* ---------------------------------------------------- credits */}
        <section>
          <h2 className="text-xl font-semibold tracking-tight">Photographs</h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink-soft">
            Every evidence photograph is a freely licensed image from Wikimedia Commons, used as a
            stand-in for what a resident&rsquo;s camera would produce. None were taken in Bhopal
            and none depict a real complaint. Portraits are generated illustrations from DiceBear
            (CC0), not photographs of anyone.
          </p>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[38rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-ink-faint">
                  <th scope="col" className="py-2.5 pr-4 font-medium">
                    File
                  </th>
                  <th scope="col" className="py-2.5 pr-4 font-medium">
                    Author
                  </th>
                  <th scope="col" className="py-2.5 font-medium">
                    Licence
                  </th>
                </tr>
              </thead>
              <tbody>
                {PHOTO_CREDITS.map((c) => (
                  <tr key={c.title} className="border-b border-line last:border-0 align-top">
                    <td className="py-2.5 pr-4">
                      <a
                        href={c.descriptionUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-ink underline underline-offset-2 hover:text-accent"
                      >
                        {c.title}
                      </a>
                    </td>
                    <td className="py-2.5 pr-4 text-ink-soft">{c.author}</td>
                    <td className="py-2.5 whitespace-nowrap text-ink-soft">{c.license}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold tracking-tight">Nothing was touched</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">
            No live government system was accessed, tested or interfered with while building this.
            No private or undocumented API was called. No personal data was scraped. No real
            Aadhaar number, PAN, OTP or payment detail appears anywhere in this project, including
            in its test data.
          </p>
        </section>
      </div>
    </Page>
  );
}
