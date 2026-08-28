import type { Metadata } from "next";
import { Suspense } from "react";
import { FeedView } from "@/components/FeedView";
import { Page, SectionHeading, SkeletonCard } from "@/components/ui";

export const metadata: Metadata = {
  title: "Ward feed",
  description:
    "Every civic complaint reported in a ward, with the clock each one is running against and whether it was actually fixed.",
};

export default function FeedPage() {
  return (
    <Page width="wide" className="py-8 sm:py-12">
      <SectionHeading
        title="Reported near you"
        lead="Everything filed in this ward, by anyone, with the clock each complaint is running against. Nothing here is hidden once the department closes it."
        className="mb-8"
      />
      <Suspense
        fallback={
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        }
      >
        <FeedView />
      </Suspense>
    </Page>
  );
}
