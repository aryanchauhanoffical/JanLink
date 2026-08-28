import { NextResponse } from "next/server";
import OpenAI from "openai";
import { requestModelCall } from "@/lib/budget";
import { classifyModelError, dictationNoteFor } from "@/lib/modelErrors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Dictation, for the browsers that cannot do it themselves.
 *
 * The first choice is always the browser's own speech recognition: it is free,
 * it is instant, and the audio never leaves the phone. Chrome, Edge and recent
 * Safari all have it. Firefox does not, and neither do several of the
 * cut-down browsers shipped on cheap Android handsets, which is exactly the
 * phone this app is built for, so "your browser cannot do it" is not an
 * acceptable answer.
 *
 * For those, the page records a short clip and posts it here to be turned into
 * text by an OpenAI transcription model. The recording is held in memory for
 * the length of one request and is never written to disk or stored.
 *
 * Whisper-family models handle Hindi, Hinglish and code-switching well, which
 * matters more here than it would in an English-only product: the sentence a
 * resident actually says is "teen din se kachra nahi uthaya", and a transcriber
 * that can only do one language at a time mangles it.
 */

const MODEL = process.env.OPENAI_TRANSCRIBE_MODEL ?? "gpt-4o-mini-transcribe";

/**
 * A minute of compressed audio is well under a megabyte, so this is generous.
 * It sits below Vercel's 4.5 MB serverless request-body cap on purpose: past that the
 * platform rejects the upload before our code runs, and the visitor would get
 * an opaque platform error instead of a sentence explaining what to do.
 */
const MAX_BYTES = 4 * 1024 * 1024;

/**
 * Lets the client find out whether the recording fallback is worth offering,
 * so a browser without speech recognition either gets a working microphone or
 * no microphone at all, never one that fails when pressed.
 */
export async function GET() {
  return NextResponse.json({ available: Boolean(process.env.OPENAI_API_KEY), model: MODEL });
}

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "No model key is configured on this deployment, so dictation is unavailable." },
      { status: 503 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Send the recording as multipart form data." }, { status: 400 });
  }

  const audio = form.get("audio");
  if (!(audio instanceof File)) {
    return NextResponse.json({ error: "No recording was attached." }, { status: 400 });
  }
  if (audio.size === 0) {
    return NextResponse.json({ error: "The recording was empty." }, { status: 400 });
  }
  if (audio.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "That recording is too long. Keep it under about a minute." },
      { status: 413 },
    );
  }

  const langField = form.get("lang");
  const lang = langField === "hi" ? "hi" : "en";

  // Same ration as triage, and counted in the same pot: one visitor should not
  // be able to spend the day's allowance by holding down a microphone.
  const visitor =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const budget = requestModelCall(visitor);

  if (!budget.allowed) {
    return NextResponse.json(
      {
        error:
          budget.reason === "daily"
            ? `The daily model allowance for this demo (${budget.limit} ${budget.limit === 1 ? "call" : "calls"}) is spent. Please type the complaint instead. It resets at midnight UTC.`
            : "You have used dictation several times in the last hour. Please type this one.",
        budget,
      },
      { status: 429 },
    );
  }

  try {
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      ...(process.env.OPENAI_BASE_URL ? { baseURL: process.env.OPENAI_BASE_URL } : {}),
    });

    const result = await client.audio.transcriptions.create({
      file: audio,
      model: MODEL,
      // A hint, not a restriction. Passing the UI language improves accuracy on
      // short clips without preventing someone speaking Hindi on the English UI
      // from being understood.
      language: lang,
      prompt:
        "A resident of an Indian city describing a civic problem in the street: garbage, a pothole, a blocked drain, a broken streetlight, stray cattle, no water. Hindi, English or a mix of both.",
    });

    const text = (result.text ?? "").trim();
    if (!text) {
      return NextResponse.json(
        { error: "Nothing could be made out in that recording. Try again, or type it." },
        { status: 422 },
      );
    }

    return NextResponse.json({ text, source: "model", budget });
  } catch (error) {
    console.error("[transcribe] failed:", error);
    const info = classifyModelError(error);
    return NextResponse.json(
      { error: dictationNoteFor(info), failure: info.kind, retryable: info.retryable },
      { status: info.kind === "no-credit" || info.kind === "bad-key" ? 503 : 502 },
    );
  }
}
