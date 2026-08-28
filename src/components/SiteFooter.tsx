import Link from "next/link";

const LINKS: { href: string; label: string }[][] = [
  [
    { href: "/report", label: "Report a problem" },
    { href: "/feed", label: "Ward feed" },
    { href: "/scorecard", label: "Ward report card" },
  ],
  [
    { href: "/how", label: "How it works" },
    { href: "/honesty", label: "What is real and what is mocked" },
    { href: "/scope", label: "Future scope" },
  ],
  [
    { href: "/officer", label: "Municipal officer view" },
    { href: "/mla", label: "Representative view" },
  ],
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="mx-auto w-full max-w-[76rem] px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <p className="text-lg font-semibold tracking-tight">JanLink</p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-soft">
              A prototype for the Build What Moves India brief. Built to argue that a civic
              complaint should carry a name, a clock, and a public record.
            </p>
          </div>

          {LINKS.map((group, i) => (
            <nav key={i} aria-label={`Footer links ${i + 1}`}>
              <ul className="space-y-2.5 text-sm">
                {group.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-ink-soft transition-colors hover:text-ink"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 border-t border-line pt-6 text-xs leading-relaxed text-ink-faint">
          <p>
            Independent prototype, not a government service. No official endorsement or
            affiliation is claimed or implied. Political parties, party symbols and elected
            representatives shown here are invented. Complaints, officers and outcomes are
            synthetic. Evidence photographs are freely licensed images from Wikimedia Commons and
            are credited on the{" "}
            <Link href="/honesty" className="underline underline-offset-2 hover:text-ink">
              disclosure page
            </Link>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
