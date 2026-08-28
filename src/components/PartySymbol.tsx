import type { PartyId } from "@/lib/types";
import { PARTIES } from "@/lib/parties";
import { cx } from "./ui";

/**
 * Ballot symbols for the invented parties.
 *
 * These are drawn rather than borrowed. Putting a real party's registered
 * symbol next to a fabricated record of failed complaints would be a smear
 * wearing a demo's clothes, and the brief is explicit about not implying any
 * official connection. The metaphor survives the substitution intact: on a
 * ballot unit you press a button next to a mark, and the mark is most of what
 * anyone remembers.
 */
function Mark({ party }: { party: PartyId }) {
  switch (PARTIES[party].symbol) {
    case "lamp":
      return (
        <>
          <path d="M12 4c-.9 1.2-1.7 2-1.7 3a1.7 1.7 0 0 0 3.4 0c0-1-.8-1.8-1.7-3Z" />
          <path d="M4.5 12.5h15c0 3-3.4 5.5-7.5 5.5s-7.5-2.5-7.5-5.5Z" />
          <path d="M9 20h6" />
        </>
      );
    case "pot":
      return (
        <>
          <path d="M9.5 4.5h5l-.7 2.6" />
          <path d="M9.8 7.1 9.5 4.5" />
          <path d="M14.2 7.1c3 1 5 3.5 5 6.4 0 3.4-3.2 6-7.2 6s-7.2-2.6-7.2-6c0-2.9 2-5.4 5-6.4Z" />
        </>
      );
    case "wheel":
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="2.4" />
          <path d="M12 4v3.6M12 16.4V20M4 12h3.6M16.4 12H20" />
          <path d="m6.3 6.3 2.6 2.6M15.1 15.1l2.6 2.6M17.7 6.3l-2.6 2.6M8.9 15.1l-2.6 2.6" />
        </>
      );
    case "tree":
      return (
        <>
          <path d="M12 3.5 5.5 13h13L12 3.5Z" />
          <path d="M12 8.5 7.5 17h9L12 8.5Z" />
          <path d="M12 17v3.5" />
        </>
      );
    default:
      return (
        <>
          <path d="M12 3.5 14 9.6l6.2.2-5 3.7 1.8 6-5-3.5-5 3.5 1.8-6-5-3.7 6.2-.2L12 3.5Z" />
        </>
      );
  }
}

export function PartySymbol({
  party,
  size = 24,
  className,
}: {
  party: PartyId;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cx("shrink-0", className)}
    >
      <Mark party={party} />
    </svg>
  );
}

/** The symbol in the frame a voter meets it in: a box on a ballot unit. */
export function BallotSymbol({
  party,
  className,
  size = 28,
}: {
  party: PartyId;
  className?: string;
  size?: number;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center justify-center rounded-[var(--r-sm)] border border-line-strong bg-surface text-ink",
        className,
      )}
      style={{ width: size + 16, height: size + 16 }}
      title={PARTIES[party].symbolLabel}
    >
      <PartySymbol party={party} size={size} />
    </span>
  );
}
