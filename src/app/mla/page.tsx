import type { Metadata } from "next";
import { MlaView } from "@/components/MlaView";
import { Page } from "@/components/ui";

export const metadata: Metadata = {
  title: "Representative view",
  description:
    "What a constituency is reporting, which department is holding the backlog, and what will appear on the public report card.",
};

export default function MlaPage() {
  return (
    <Page width="wide" className="py-8 sm:py-12">
      <MlaView />
    </Page>
  );
}
