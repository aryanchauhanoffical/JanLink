import type { Metadata } from "next";
import { TrackView } from "@/components/TrackView";
import { Page } from "@/components/ui";

export const metadata: Metadata = {
  title: "Your complaint",
  description:
    "Follow a civic complaint: who holds it now, how long they have left, and what happens automatically if nobody acts.",
};

export default async function TrackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Page width="narrow" className="py-8 sm:py-10">
      <TrackView id={id} />
    </Page>
  );
}
