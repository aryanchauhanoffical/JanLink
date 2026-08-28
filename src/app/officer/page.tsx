import type { Metadata } from "next";
import { OfficerView } from "@/components/OfficerView";
import { Page } from "@/components/ui";

export const metadata: Metadata = {
  title: "Municipal officer queue",
  description:
    "The ward officer's queue, sorted by time remaining. Closing a complaint requires a photograph the resident can reject.",
};

export default function OfficerPage() {
  return (
    <Page width="wide" className="py-8 sm:py-12">
      <OfficerView />
    </Page>
  );
}
