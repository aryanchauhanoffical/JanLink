import type { Metadata } from "next";
import { MeView } from "@/components/MeView";
import { Page } from "@/components/ui";

export const metadata: Metadata = {
  title: "My complaints",
  description: "The complaints you have filed, your ward, and the representative answerable for it.",
};

export default function MePage() {
  return (
    <Page width="default" className="py-8 sm:py-12">
      <MeView />
    </Page>
  );
}
