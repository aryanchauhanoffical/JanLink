"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { MapPin, X } from "@phosphor-icons/react/dist/ssr";
import { CITY } from "@/lib/geo";
import { Button, cx } from "./ui";

/**
 * What every visitor is owed before they touch anything.
 *
 * Two facts, and both of them are the kind a demo is tempted to bury:
 *
 *   1. Every complaint in here is invented. Somebody opening a civic
 *      accountability site and seeing 500 records with running clocks will
 *      reasonably assume they are real, and letting them assume that would be
 *      the single most dishonest thing this project could do.
 *   2. The geography is Bhopal only. The mechanism has nothing city-specific in
 *      it, but the data does, and a visitor from Indore should learn that in the
 *      first two seconds rather than after hunting for their ward.
 *
 * Nothing is remembered, deliberately. It appears on every page load, so a
 * second person on the same laptop, or the same person returning a week later,
 * gets the disclosure the first visitor got. Storing a dismissal would mean the
 * one arrival that mattered is the one that never saw it.
 *
 * Moving between pages inside the app does not re-trigger it: the root layout
 * stays mounted across client navigation, so it fires on a real page load and
 * not in the middle of filing a complaint.
 *
 * Rendered on the server as well as the client. It depends on nothing but
 * component state, so there is no reason to make a visitor wait for hydration
 * to find out this is a prototype.
 */
export function WelcomeNotice() {
  const [dismissed, setDismissed] = useState(false);
  const open = !dismissed;

  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef<Element | null>(null);

  const dismiss = useCallback(() => setDismissed(true), []);

  useEffect(() => {
    if (!open) return;

    restoreFocus.current = document.activeElement;
    closeButton.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        dismiss();
        return;
      }
      // Keep Tab inside the dialog: a modal a keyboard user can tab out of,
      // behind an inert page, is a trap of a different kind.
      if (e.key !== "Tab" || !dialog.current) return;
      const focusable = dialog.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      (restoreFocus.current as HTMLElement | null)?.focus?.();
    };
  }, [open, dismiss]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
        className={cx(
          "max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-[var(--r-lg)] border border-line bg-paper shadow-2xl",
          "sm:rounded-[var(--r-lg)]",
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-faint">
              <MapPin size={13} weight="fill" />
              Before you start
            </p>
            <h2
              id="welcome-title"
              className="mt-2 text-xl font-semibold leading-snug tracking-tight text-ink"
            >
              This is a working prototype, not a live service
            </h2>
          </div>
          <button
            ref={closeButton}
            type="button"
            onClick={dismiss}
            aria-label="Close"
            className="-mr-2 -mt-1 shrink-0 rounded-full p-2 text-ink-faint transition-colors hover:bg-sunk hover:text-ink"
          >
            <X size={18} weight="bold" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5 text-sm leading-relaxed text-ink-soft">
          <p>
            JanLink was built for the{" "}
            <span className="font-medium text-ink">Build What Moves India</span> hackathon. It is an
            independent prototype and is not affiliated with any government body.
          </p>

          <ul className="space-y-3">
            <Point label="The city">
              Everything here is{" "}
              <span className="font-medium text-ink">
                {CITY.city}, {CITY.state}
              </span>
              . Real constituencies, real wards, real PIN codes. Nothing about the app is specific to
              one city (only the data is), so a public release would cover the whole country.
            </Point>

            <Point label="The complaints">
              Every complaint, photograph and timer you are about to see is{" "}
              <span className="font-medium text-ink">demonstration data</span>. None of it was
              reported by a real person and none of it reaches a municipal office.
            </Point>

            <Point label="The representatives">
              Every MLA, party and ballot symbol is{" "}
              <span className="font-medium text-ink">invented</span>. Putting a made-up record of
              failure next to a real politician&rsquo;s name would be a smear, so we did not.
            </Point>
          </ul>

          <p className="rounded-[var(--r-sm)] border border-line bg-sunk px-3.5 py-3 text-xs">
            Anything you file stays in this browser. An MVP has no business pretending otherwise.
            Aadhaar and DigiLocker verification, real ward boundaries and filing into a municipal
            system are all listed under{" "}
            <Link href="/scope" className="font-medium text-accent underline underline-offset-2">
              future scope
            </Link>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-line px-6 py-4">
          <Button onClick={dismiss}>Got it, show me</Button>
          <Link
            href="/honesty"
            onClick={dismiss}
            className="text-sm font-medium text-ink-soft underline underline-offset-4 hover:text-ink"
          >
            What is real and what is mocked
          </Link>
        </div>
      </div>
    </div>
  );
}

function Point({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span
        aria-hidden
        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
      />
      <span>
        <span className="font-semibold text-ink">{label}. </span>
        {children}
      </span>
    </li>
  );
}
