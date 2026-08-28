import type { Metadata } from "next";
import { Suspense } from "react";
import { ScorecardView } from "@/components/ScorecardView";
import { Page } from "@/components/ui";

export const metadata: Metadata = {
  title: "Ward report card",
  description:
    "How many civic complaints a constituency actually fixed, how many it closed without fixing, and who is answerable for the difference.",
};

export default function ScorecardPage() {
  return (
    <Page width="wide" className="py-8 sm:py-12">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-[var(--r-lg)] bg-sunk" />}>
        <ScorecardView />
      </Suspense>
    </Page>
  );
}
