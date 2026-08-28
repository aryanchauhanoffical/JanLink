"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, House, ListMagnifyingGlass, Scales } from "@phosphor-icons/react/dist/ssr";
import type { StringKey } from "@/lib/i18n";
import { useT } from "@/lib/useT";
import { cx } from "./ui";

const TABS: {
  href: string;
  key: StringKey;
  Icon: typeof House;
  primary?: boolean;
}[] = [
  { href: "/", key: "tabHome", Icon: House },
  { href: "/feed", key: "tabWard", Icon: ListMagnifyingGlass },
  { href: "/report", key: "tabReport", Icon: Camera, primary: true },
  { href: "/scorecard", key: "tabScorecard", Icon: Scales },
];

/**
 * Mobile navigation lives at the bottom because that is where a thumb is. The
 * reporting action is the one thing this app exists to make easy, so it gets
 * the middle slot and the only filled treatment.
 */
export function TabBar() {
  const pathname = usePathname();
  const { t } = useT();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {TABS.map(({ href, key, Icon, primary }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                  active ? "text-accent" : "text-ink-faint",
                )}
              >
                <span
                  className={cx(
                    "flex h-8 w-12 items-center justify-center rounded-full transition-colors",
                    primary
                      ? "bg-accent text-accent-on"
                      : active
                        ? "bg-accent-soft"
                        : "bg-transparent",
                  )}
                >
                  <Icon size={20} weight={active && !primary ? "fill" : "regular"} />
                </span>
                {t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
