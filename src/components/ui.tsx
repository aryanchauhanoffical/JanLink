import type { ReactNode, ButtonHTMLAttributes, AnchorHTMLAttributes } from "react";
import Link from "next/link";

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

/* ------------------------------------------------------------------ buttons */

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

/**
 * Touch targets are 48px at `md` and 56px at `lg`. This audience is using a
 * cheap phone, often one-handed, often outdoors, sometimes holding a bag of
 * vegetables. Small buttons are an accessibility failure here, not a style.
 */
const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-accent text-accent-on border border-accent hover:bg-accent-hover active:translate-y-px",
  secondary:
    "bg-surface text-ink border border-line-strong hover:border-accent hover:text-accent active:translate-y-px",
  ghost: "bg-transparent text-ink-soft border border-transparent hover:text-ink hover:bg-sunk",
  danger: "bg-surface text-bad border border-bad-line hover:bg-bad-soft active:translate-y-px",
};

const SIZES: Record<Size, string> = {
  sm: "min-h-9 px-3 text-sm gap-1.5",
  md: "min-h-12 px-4 text-[15px] gap-2",
  lg: "min-h-14 px-6 text-base gap-2.5",
};

const BUTTON_BASE =
  "inline-flex items-center justify-center rounded-[var(--r-md)] font-medium transition-colors " +
  "disabled:opacity-45 disabled:pointer-events-none select-none";

export function Button({
  variant = "primary",
  size = "md",
  full,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  full?: boolean;
}) {
  return (
    <button
      className={cx(BUTTON_BASE, VARIANTS[variant], SIZES[size], full && "w-full", className)}
      {...rest}
    />
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  full,
  className,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: Variant;
  size?: Size;
  full?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cx(BUTTON_BASE, VARIANTS[variant], SIZES[size], full && "w-full", className)}
      {...rest}
    />
  );
}

/* ------------------------------------------------------------------- layout */

export function Page({
  children,
  className,
  width = "default",
}: {
  children: ReactNode;
  className?: string;
  width?: "default" | "narrow" | "wide";
}) {
  const w =
    width === "narrow" ? "max-w-[42rem]" : width === "wide" ? "max-w-[76rem]" : "max-w-[60rem]";
  return <div className={cx("mx-auto w-full px-4 sm:px-6", w, className)}>{children}</div>;
}

export function Card({
  children,
  className,
  as: As = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "article" | "section" | "li";
}) {
  return (
    <As
      className={cx(
        "rounded-[var(--r-lg)] border border-line bg-surface",
        className,
      )}
    >
      {children}
    </As>
  );
}

export function SectionHeading({
  title,
  lead,
  className,
}: {
  title: string;
  lead?: string;
  className?: string;
}) {
  return (
    <div className={cx("max-w-[46rem]", className)}>
      <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance">{title}</h2>
      {lead ? <p className="mt-3 text-ink-soft leading-relaxed text-pretty">{lead}</p> : null}
    </div>
  );
}

/* ------------------------------------------------------------------- badges */

type Tone = "neutral" | "ok" | "warn" | "bad" | "accent";

const TONES: Record<Tone, string> = {
  neutral: "bg-sunk text-ink-soft border-line",
  ok: "bg-ok-soft text-ok border-ok-line",
  warn: "bg-warn-soft text-warn border-warn-line",
  bad: "bg-bad-soft text-bad border-bad-line",
  accent: "bg-accent-soft text-accent border-accent-line",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * Marks anything that is not real. Used relentlessly and on purpose: a reviewer
 * should never have to guess which part of this is a working system and which
 * part is a stand-in.
 */
export function MockTag({
  children = "Mocked",
  detail,
}: {
  children?: ReactNode;
  detail?: string;
}) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-line-strong bg-sunk px-2 py-0.5 text-[11px] font-medium text-ink-faint"
      title={detail}
    >
      <span aria-hidden className="block h-1.5 w-1.5 rounded-full bg-ink-faint/60" />
      {children}
    </span>
  );
}

/* --------------------------------------------------------------------- form */

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
  optional,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor: string;
  children: ReactNode;
  optional?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
        {optional ? <span className="ml-2 font-normal text-ink-faint">optional</span> : null}
      </label>
      {hint ? <p className="text-sm text-ink-soft leading-snug">{hint}</p> : null}
      {children}
      {error ? (
        <p role="alert" className="text-sm font-medium text-bad">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export const inputClass =
  "w-full min-h-12 rounded-[var(--r-sm)] border border-line-strong bg-surface px-3.5 py-3 " +
  "text-[16px] text-ink placeholder:text-ink-faint " +
  "focus:border-accent focus:outline-none";

/* -------------------------------------------------------------------- media */

/**
 * Evidence photography. The aspect box is not decoration: reserving the space
 * keeps the feed from jumping on a slow connection, which is the connection
 * this is built for.
 */
export function Photo({
  src,
  alt,
  ratio = "4 / 3",
  className,
  priority,
  rounded = "lg",
}: {
  src: string;
  alt: string;
  ratio?: string;
  className?: string;
  priority?: boolean;
  rounded?: "lg" | "md" | "none";
}) {
  const r =
    rounded === "none"
      ? ""
      : rounded === "md"
        ? "rounded-[var(--r-md)]"
        : "rounded-[var(--r-lg)]";
  return (
    <div
      className={cx("relative overflow-hidden bg-sunk", r, className)}
      style={{ aspectRatio: ratio }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  );
}

/* ------------------------------------------------------------------- states */

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-[var(--r-lg)] border border-dashed border-line-strong bg-surface/60 px-6 py-14 text-center">
      <p className="text-lg font-medium text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-ink-soft leading-relaxed">{body}</p>
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-[var(--r-lg)] border border-line bg-surface">
      <div className="aspect-[4/3] w-full animate-pulse bg-sunk" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-sunk" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-sunk" />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- misc */

export function Stat({
  value,
  label,
  tone = "neutral",
  sub,
}: {
  value: ReactNode;
  label: string;
  tone?: Tone;
  sub?: string;
}) {
  const color =
    tone === "ok"
      ? "text-ok"
      : tone === "bad"
        ? "text-bad"
        : tone === "warn"
          ? "text-warn"
          : "text-ink";
  return (
    <div>
      <div className={cx("font-mono text-3xl font-semibold tabular-nums tracking-tight", color)}>
        {value}
      </div>
      <div className="mt-1.5 text-sm font-medium text-ink">{label}</div>
      {sub ? <div className="mt-0.5 text-xs text-ink-faint">{sub}</div> : null}
    </div>
  );
}
