/**
 * Turning a model failure into a sentence a person can act on.
 *
 * "Something went wrong" is the worst possible message here, because the four
 * things that actually go wrong need four different responses from the reader:
 *
 *   OUT OF CREDIT   Nothing they do will help. Say so, say it resets, and stop
 *                   inviting a retry that cannot succeed.
 *   RATIONED        This demo's own daily cap, not OpenAI's. Waiting works.
 *   BUSY            A transient rate limit. Retrying in a moment works.
 *   MISCONFIGURED   The deployment's problem, not the visitor's. Say that
 *                   plainly rather than implying they did something wrong.
 *
 * A hackathon demo runs on a prepaid balance that can empty mid-review, so the
 * out-of-credit case is not hypothetical. When it happens the app must degrade
 * to something that still works and explain itself, rather than showing a
 * stack trace or, worse, silently pretending nothing changed.
 */

export type ModelFailure =
  | "no-credit"
  | "rate-limited"
  | "bad-key"
  | "too-large"
  | "bad-audio"
  | "unreachable";

export interface ModelErrorInfo {
  kind: ModelFailure;
  /** Shown to the citizen. Plain, non-technical, and never blames them. */
  message: string;
  /** Whether trying the same thing again could plausibly work. */
  retryable: boolean;
}

interface OpenAIErrorish {
  status?: number;
  code?: string;
  type?: string;
  error?: { code?: string; type?: string; message?: string };
  message?: string;
}

export function classifyModelError(error: unknown): ModelErrorInfo {
  const e = (error ?? {}) as OpenAIErrorish;
  const code = e.code ?? e.error?.code ?? "";
  const type = e.type ?? e.error?.type ?? "";
  const status = typeof e.status === "number" ? e.status : 0;
  const text = `${code} ${type} ${e.message ?? ""} ${e.error?.message ?? ""}`.toLowerCase();

  if (
    code === "insufficient_quota" ||
    type === "insufficient_quota" ||
    text.includes("insufficient_quota") ||
    text.includes("exceeded your current quota") ||
    text.includes("billing_hard_limit_reached")
  ) {
    return {
      kind: "no-credit",
      retryable: false,
      message:
        "This demo's model credit has run out, so the AI step is switched off for now. Everything else still works, and the credit is topped up periodically.",
    };
  }

  if (status === 401 || status === 403 || code === "invalid_api_key" || text.includes("invalid api key")) {
    return {
      kind: "bad-key",
      retryable: false,
      message:
        "The AI step is not configured correctly on this deployment. That is our problem, not yours. Nothing you did caused it.",
    };
  }

  if (status === 413 || text.includes("too large") || text.includes("maximum content length")) {
    return {
      kind: "too-large",
      retryable: false,
      message: "That was too large for the AI step to read. Try a smaller photo or a shorter recording.",
    };
  }

  // "Audio file might be corrupted or unsupported": usually a container the
  // filename did not match, occasionally a genuinely empty recording.
  if (
    text.includes("corrupted or unsupported") ||
    text.includes("invalid file format") ||
    text.includes("unsupported file")
  ) {
    return {
      kind: "bad-audio",
      retryable: true,
      message: "That recording could not be read.",
    };
  }

  if (status === 429 || code === "rate_limit_exceeded" || text.includes("rate limit")) {
    return {
      kind: "rate-limited",
      retryable: true,
      message: "The AI step is busy at the moment. Wait about a minute and it will go through.",
    };
  }

  return {
    kind: "unreachable",
    retryable: true,
    message: "The AI step could not be reached just now.",
  };
}

/**
 * The same event told two ways.
 *
 * Triage has somewhere to fall back to, so its message ends with reassurance:
 * the complaint was still filed and still routed. Dictation has nowhere to fall
 * back to, so its message ends with the one thing that does work: typing.
 */
export function triageNoteFor(info: ModelErrorInfo): string {
  return `${info.message} Your complaint was still filed, and it was routed on this device instead.`;
}

export function dictationNoteFor(info: ModelErrorInfo): string {
  return info.retryable
    ? `${info.message} Please type the complaint, or try the microphone again shortly.`
    : `${info.message} Please type the complaint instead.`;
}
