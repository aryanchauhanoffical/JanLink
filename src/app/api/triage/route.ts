import { NextResponse } from "next/server";
import OpenAI from "openai";
import { CATEGORIES, CATEGORY_BY_ID } from "@/lib/catalog";
import { requestModelCall } from "@/lib/budget";
import { classifyModelError, triageNoteFor } from "@/lib/modelErrors";
import { triageOffline, type TriageResult } from "@/lib/triage";
import type { CategoryId } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * Triage: photo plus a sentence in, department plus service window out.
 *
 * This is the one place where a model earns its keep in this product. The
 * citizen's job on every existing portal is to translate their problem into the
 * municipality's filing system: pick the portal, the department, the category
 * code. That translation is what the model does here instead, and it is why the
 * report screen has no department dropdown on it.
 *
 * If the key is missing, the call fails, or it takes too long, we fall back to
 * an on-device keyword pass and say so in the response. A civic tool that stops
 * working when an API is down is not a civic tool.
 */

const MODEL = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

const CATEGORY_LINES = CATEGORIES.map(
  (c) =>
    `- ${c.id}: ${c.label}. Also said as: ${c.aka.join(", ")}. Goes to ${c.department}, ${c.slaHours}h window.`,
).join("\n");

const SYSTEM = `You triage civic complaints for an Indian municipal corporation.

A resident sends a photograph and a short description. The description may be in
English, Hindi, Hinglish or a regional language, and is often a single hurried
sentence typed on a phone.

Your job:
1. Choose exactly one category from the list.
2. Write a short neutral title in English, at most 70 characters, describing what
   is wrong and nothing else. No greetings, no pleading, no blame, no ALL CAPS.
3. Judge severity:
   - hazard: an immediate risk to health or safety (sewage in the street, a deep
     pit on a road, burning waste, live electrical danger, anything by a school
     or hospital gate).
   - urgent: it has persisted, is spreading, or blocks daily use.
   - routine: everything else.
4. Give one plain sentence explaining the category choice, addressed to the
   resident as "you". No jargon.

The title is the official record line that municipal staff read, so it is always
in English regardless of what language the resident wrote in. The reason is
spoken to the resident, so it follows LANGUAGE below.

Categories:
${CATEGORY_LINES}

If the photograph and the text disagree, trust the photograph and say so in your
reason. If neither is clear, pick the closest category and report low confidence.

Reply with JSON only, in exactly this shape:
{"category": "<one id from the list>", "title": "<max 70 chars>",
 "severity": "routine" | "urgent" | "hazard", "confidence": <0 to 1>,
 "reason": "<one plain sentence>"}`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["category", "title", "severity", "confidence", "reason"],
  properties: {
    category: { type: "string", enum: CATEGORIES.map((c) => c.id) },
    title: { type: "string" },
    severity: { type: "string", enum: ["routine", "urgent", "hazard"] },
    confidence: { type: "number" },
    reason: { type: "string" },
  },
} as const;

interface Body {
  description?: string;
  photo?: string; // data URL or https URL
  hintCategory?: CategoryId;
  lang?: "en" | "hi";
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Malformed request body." }, { status: 400 });
  }

  const description = (body.description ?? "").slice(0, 1200).trim();
  const lang = body.lang === "hi" ? "hi" : "en";
  const photo = typeof body.photo === "string" ? body.photo : undefined;

  if (!description && !photo) {
    return NextResponse.json(
      { error: "Send a photograph, a description, or both." },
      { status: 400 },
    );
  }

  const fallback = (): TriageResult => triageOffline(description, body.hintCategory);

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({
      ...decorate(fallback()),
      note: "No model key is configured on this deployment, so this was classified on-device.",
    });
  }

  // Budget guard. A demo link that anyone can open should not be able to drain
  // a prepaid account, so the model is rationed and the on-device classifier
  // takes over once the ration is spent. The journey never breaks.
  const visitor =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const budget = requestModelCall(visitor);

  if (!budget.allowed) {
    return NextResponse.json({
      ...decorate(fallback()),
      budget,
      note:
        budget.reason === "daily"
          ? `The daily model allowance for this demo (${budget.limit} ${budget.limit === 1 ? "call" : "calls"}) is spent, so this was classified on-device. It resets at midnight UTC.`
          : "You have run several complaints through the model in the last hour, so this one was classified on-device.",
    });
  }

  try {
    // OPENAI_BASE_URL lets this point at any OpenAI-compatible gateway, which
    // is how the free GitHub Models endpoint is used. See README.
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      ...(process.env.OPENAI_BASE_URL ? { baseURL: process.env.OPENAI_BASE_URL } : {}),
    });

    const userContent: OpenAI.Chat.Completions.ChatCompletionContentPart[] = [
      {
        type: "text",
        text: description
          ? `The resident wrote: "${description}"`
          : "The resident sent a photograph with no description.",
      },
    ];

    // Data URLs are accepted directly, which keeps the citizen's photograph off
    // any storage bucket during triage.
    if (photo && (photo.startsWith("data:image/") || photo.startsWith("https://"))) {
      userContent.push({ type: "image_url", image_url: { url: photo, detail: "auto" } });
    }

    // The explanation is addressed to the resident, so it has to arrive in the
    // language they are reading the app in. The title deliberately does not:
    // it is the line the department files against.
    const languageRule =
      lang === "hi"
        ? 'LANGUAGE: write "reason" in Hindi, in Devanagari script. Keep "title" in English.'
        : 'LANGUAGE: write "reason" in English. Keep "title" in English.';

    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      { role: "system", content: `${SYSTEM}\n\n${languageRule}` },
      { role: "user", content: userContent },
    ];

    /**
     * Chat Completions rather than the Responses API on purpose.
     *
     * Responses is OpenAI's newer surface, but it is OpenAI-only. Chat
     * Completions is what every OpenAI-compatible gateway implements, including
     * the free GitHub Models endpoint, and it supports both the vision input and
     * the structured output this needs. One code path that runs everywhere beats
     * a better one that runs in a single place.
     */
    const call = (format: "json_schema" | "json_object") =>
      client.chat.completions.create(
        {
          model: MODEL,
          messages,
          max_tokens: 400,
          response_format:
            format === "json_schema"
              ? {
                  type: "json_schema",
                  json_schema: {
                    name: "civic_triage",
                    schema: SCHEMA as unknown as Record<string, unknown>,
                    strict: true,
                  },
                }
              : { type: "json_object" },
        },
        { timeout: 20_000 },
      );

    let completion;
    try {
      completion = await call("json_schema");
    } catch (schemaError) {
      // Not every gateway implements strict schemas. Plain JSON mode is
      // universal, and the response is validated below either way.
      console.warn("[triage] strict schema rejected, retrying in JSON mode:", schemaError);
      completion = await call("json_object");
    }

    const raw = completion.choices[0]?.message?.content;
    if (!raw) throw new Error("Model returned no text output.");

    const parsed = JSON.parse(raw) as Omit<TriageResult, "source">;
    if (!CATEGORY_BY_ID[parsed.category]) throw new Error("Model returned an unknown category.");

    return NextResponse.json(
      decorate({
        category: parsed.category,
        title: String(parsed.title ?? "").slice(0, 90) || CATEGORY_BY_ID[parsed.category].label,
        severity: ["routine", "urgent", "hazard"].includes(parsed.severity)
          ? parsed.severity
          : "routine",
        reason: String(parsed.reason ?? ""),
        confidence: Math.max(0, Math.min(1, Number(parsed.confidence) || 0.7)),
        source: "model",
        budget,
      }),
    );
  } catch (error) {
    // Deliberately not a 5xx: the citizen gets a working classification either
    // way, and the client shows which engine produced it.
    console.error("[triage] model path failed, using offline classifier:", error);
    // Four different failures need four different sentences: an empty prepaid
    // balance is not the same news as a busy minute. See lib/modelErrors.ts.
    const info = classifyModelError(error);
    return NextResponse.json({
      ...decorate(fallback()),
      budget,
      failure: info.kind,
      retryable: info.retryable,
      note: triageNoteFor(info),
    });
  }
}

/** Attaches the routing consequences the citizen actually needs to see. */
function decorate(result: TriageResult & { budget?: unknown }) {
  const def = CATEGORY_BY_ID[result.category];
  return {
    ...result,
    department: def.department,
    slaHours: def.slaHours,
    proofRequired: def.proofRequired,
    categoryLabel: def.label,
  };
}
