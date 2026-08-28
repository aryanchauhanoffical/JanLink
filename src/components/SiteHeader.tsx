"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore, sessionLabels } from "@/lib/store";
import { LANGS, type StringKey } from "@/lib/i18n";
import { useT } from "@/lib/useT";
import { ThemeToggle } from "./ThemeToggle";
import { cx } from "./ui";

const NAV: { href: string; key: StringKey }[] = [
  { href: "/report", key: "navReport" },
  { href: "/feed", key: "navFeed" },
  { href: "/scorecard", key: "navScorecard" },
  { href: "/how", key: "navHow" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { session, lang, setLang, ready } = useStore();
  const { t } = useT();
  const labels = sessionLabels(session);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
      {/* Required by the brief and correct on its own terms: nobody should be
          able to mistake this prototype for a government service. */}
      <p className="bg-ink px-4 py-1.5 text-center text-[11px] font-medium leading-tight text-paper">
        Independent prototype. Not a government service, and not affiliated with any
        authority.{" "}
        <Link href="/honesty" className="underline underline-offset-2">
          What is real and what is mocked
        </Link>
      </p>

      <div className="mx-auto flex h-16 w-full max-w-[76rem] items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <LogoMark />
          <span className="text-lg">JanLink</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cx(
                  "rounded-[var(--r-sm)] px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-accent-soft text-accent" : "text-ink-soft hover:text-ink",
                )}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <div
            className="flex items-center rounded-full border border-line bg-surface p-0.5"
            role="group"
            aria-label="Language"
          >
            {LANGS.map((l) => (
              <button
                key={l.id}
                onClick={() => setLang(l.id)}
                aria-pressed={lang === l.id}
                className={cx(
                  "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                  lang === l.id
                    ? "bg-accent text-accent-on"
                    : "text-ink-soft hover:text-ink",
                )}
              >
                {l.native}
              </button>
            ))}
          </div>

          {ready && labels ? (
            <Link
              href="/me"
              className="hidden max-w-[13rem] items-center gap-2 rounded-full border border-line bg-surface py-1.5 pl-3 pr-3 text-xs sm:flex"
            >
              <span className="truncate font-medium text-ink">{session?.name}</span>
              <span className="truncate text-ink-faint">
                W{labels.ward?.number}
              </span>
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}

/** A link in a chain: the citizen and the office that answers to them. */
function LogoMark() {
  return (
    <svg viewBox="0 0 24 24" width={26} height={26} aria-hidden fill="none">
      <rect x="0.75" y="0.75" width="22.5" height="22.5" rx="6" className="fill-accent" />
      <path
        d="M9.4 12.6a2.9 2.9 0 0 1 0-4.1l1.5-1.5a2.9 2.9 0 0 1 4.1 4.1l-.8.8"
        stroke="var(--accent-on)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M14.6 11.4a2.9 2.9 0 0 1 0 4.1l-1.5 1.5a2.9 2.9 0 0 1-4.1-4.1l.8-.8"
        stroke="var(--accent-on)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}
