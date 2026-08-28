"use client";

import Link from "next/link";
import { useState } from "react";
import { CONSTITUENCY_BY_ID, WARD_BY_ID, WARDS } from "@/lib/geo";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/useT";
import { Button, Card, Field, MockTag, inputClass } from "./ui";

const DEMO_WARD = "w-53";

/**
 * Everything behind this needs to know which ward the person is standing in,
 * because that is what decides who is answerable. It does not need to know who
 * they are, and this build deliberately cannot verify that anyway.
 *
 * A reviewer gets through in one tap. Anyone who wants to see the real shape of
 * the flow can pick their own area instead.
 */
export function SignInGate({ children }: { children: React.ReactNode }) {
  const { session, signIn, ready } = useStore();
  const { t } = useT();
  const [expanded, setExpanded] = useState(false);
  const [wardId, setWardId] = useState(DEMO_WARD);
  const [name, setName] = useState("");

  if (!ready) {
    return (
      <div className="mx-auto max-w-md space-y-3 py-16">
        <div className="h-10 animate-pulse rounded bg-sunk" />
        <div className="h-24 animate-pulse rounded bg-sunk" />
      </div>
    );
  }

  if (session) return <>{children}</>;

  const useDemo = () => {
    const ward = WARD_BY_ID[DEMO_WARD];
    signIn({
      name: "Ritu Ahirwar",
      phone: "+91 98XXX XXX41",
      wardId: ward.id,
      constituencyId: ward.constituencyId,
      verifiedAt: new Date().toISOString(),
    });
  };

  const useChosen = () => {
    const ward = WARD_BY_ID[wardId];
    signIn({
      name: name.trim() || "Resident",
      phone: "+91 98XXX XXX00",
      wardId: ward.id,
      constituencyId: ward.constituencyId,
      verifiedAt: new Date().toISOString(),
    });
  };

  const demoWard = WARD_BY_ID[DEMO_WARD];
  const demoConstituency = CONSTITUENCY_BY_ID[demoWard.constituencyId];

  return (
    <Card className="mx-auto my-12 max-w-lg p-6">
      <h1 className="text-xl font-semibold tracking-tight">{t("whichArea")}</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t("whichAreaLead")}</p>

      <div className="mt-6 space-y-3">
        <Button full size="lg" onClick={useDemo}>
          {t("continueAsResident")} {demoWard.name}
        </Button>
        <p className="text-center text-xs text-ink-faint">
          Ward {demoWard.number}, {demoConstituency.name}. Signs you in instantly for review.
        </p>
      </div>

      {expanded ? (
        <div className="mt-6 space-y-4 border-t border-line pt-6">
          <Field
            label={t("yourWard")}
            hint="In the real thing this comes from your PIN code and location, with this list as the correction."
            htmlFor="ward"
          >
            <select
              id="ward"
              className={inputClass}
              value={wardId}
              onChange={(e) => setWardId(e.target.value)}
            >
              {WARDS.map((w) => (
                <option key={w.id} value={w.id}>
                  Ward {w.number}, {w.name} ({CONSTITUENCY_BY_ID[w.constituencyId].name})
                </option>
              ))}
            </select>
          </Field>

          <Field label={t("yourName")} htmlFor="name" optional hint="Shown on the complaint you file.">
            <input
              id="name"
              className={inputClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Resident"
              autoComplete="name"
            />
          </Field>

          <div className="flex items-center gap-2 rounded-[var(--r-sm)] border border-dashed border-line-strong bg-sunk px-3 py-2.5">
            <MockTag>{t("noOtpSent")}</MockTag>
            <span className="text-xs leading-snug text-ink-faint">
              Identity checks are out of scope for this build.{" "}
              <Link href="/scope" className="underline underline-offset-2">
                Future scope
              </Link>
            </span>
          </div>

          <Button full size="lg" variant="secondary" onClick={useChosen}>
            {t("continue")}
          </Button>
        </div>
      ) : (
        <button
          onClick={() => setExpanded(true)}
          className="mt-5 w-full text-sm font-medium text-accent underline-offset-4 hover:underline"
        >
          {t("chooseDifferentArea")}
        </button>
      )}
    </Card>
  );
}
