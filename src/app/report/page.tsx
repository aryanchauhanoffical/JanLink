import type { Metadata } from "next";
import { SignInGate } from "@/components/SignInGate";
import { ReportFlow } from "@/components/ReportFlow";
import { Page } from "@/components/ui";

export const metadata: Metadata = {
  title: "Report a problem",
  description:
    "File a civic complaint with one photograph. JanLink names the problem, routes it to the municipal department that owns it, and starts a public clock.",
};

export default function ReportPage() {
  return (
    <Page width="narrow" className="py-8 sm:py-12">
      <SignInGate>
        <ReportFlow />
      </SignInGate>
    </Page>
  );
}
