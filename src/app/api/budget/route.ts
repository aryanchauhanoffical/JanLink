import { NextResponse } from "next/server";
import { budgetStatus } from "@/lib/budget";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * How much of today's model allowance is left. Handy while demoing, and the
 * quickest way to tell whether the deployed link is still on the model path or
 * has dropped to the on-device classifier.
 */
export async function GET() {
  return NextResponse.json({
    ...budgetStatus(),
    keyConfigured: Boolean(process.env.OPENAI_API_KEY),
  });
}
