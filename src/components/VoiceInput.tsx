"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Microphone, Spinner, Stop } from "@phosphor-icons/react/dist/ssr";
import { useStore } from "@/lib/store";
import { Button } from "./ui";

/**
 * Dictation, because typing a paragraph in Devanagari on a cheap phone keyboard
 * is a barrier that has nothing to do with the complaint.
 *
 * Two routes, and the free one is always preferred:
 *
 *   ON-DEVICE   The browser's own speech recognition. Instant, costs nothing,
 *               and the audio never leaves the phone. Chrome, Edge and recent
 *               Safari have it.
 *
 *   RECORD      Everywhere else, meaning Firefox and the cut-down browsers on
 *               cheap Android handsets, record a clip and post it to
 *               /api/transcribe. Slower, and it costs a fraction of a cent,
 *               but it works. That is precisely the phone this is built for.
 *
 * The distinction is stated in the UI rather than hidden, because the two are
 * not the same promise: one keeps your voice on your phone and the other sends
 * it to a transcription service. A person dictating a complaint about their own
 * street deserves to know which is happening.
 */

/* ------------------------------------------------ browser speech recognition */

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}

type Ctor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): Ctor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function canRecord(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.MediaRecorder !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia)
  );
}

/**
 * Container handling, which is where this quietly broke once.
 *
 * Every browser records into a different container. Chrome gives WebM, Firefox
 * gives Ogg, Safari gives MP4. The transcription API works out the format from
 * the FILENAME, not from the MIME type on the upload, so an Ogg recording sent
 * as `complaint.webm` comes back as "Audio file might be corrupted or
 * unsupported" and the microphone looks broken on Firefox while working
 * perfectly on Chrome.
 *
 * So: ask for a format we know is accepted, then name the file after whatever
 * the browser actually produced.
 */

/** Formats the transcription API accepts, best first. */
const PREFERRED_TYPES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/ogg;codecs=opus",
  "audio/ogg",
  "audio/mp4",
];

function pickRecordingType(): MediaRecorderOptions | undefined {
  if (typeof MediaRecorder.isTypeSupported !== "function") return undefined;
  for (const mimeType of PREFERRED_TYPES) {
    if (MediaRecorder.isTypeSupported(mimeType)) return { mimeType };
  }
  // Let the browser choose. extensionFor still names the file correctly.
  return undefined;
}

/**
 * Container to file extension.
 *
 * The CONTAINER decides the extension, never the codec, and the two get
 * confused easily: Chrome reports `audio/webm;codecs=opus`, which is a WebM
 * file containing Opus audio, not an Ogg file. Matching "opus" before "webm"
 * names it .ogg and the upload is rejected as corrupt. So the container is
 * tested first, and the codec is only a last resort.
 */
function extensionFor(mimeType: string): string {
  const container = (mimeType || "").toLowerCase().split(";")[0].trim();
  if (container.includes("webm")) return "webm";
  if (container.includes("ogg")) return "ogg";
  if (container.includes("mp4") || container.includes("m4a") || container.includes("aac")) {
    return "mp4";
  }
  if (container.includes("mpeg") || container.includes("mp3")) return "mp3";
  if (container.includes("wav")) return "wav";
  if (container.includes("flac")) return "flac";
  // Bare `audio/opus` is rare but real, and Opus lives in an Ogg container.
  if (container.includes("opus")) return "ogg";
  return "webm";
}

/** Capability detection is a client-only fact that never changes after load. */
const noopSubscribe = () => () => {};

/** Longest clip we will record. Past this the recorder stops itself. */
const MAX_SECONDS = 60;

type Mode = "none" | "speech" | "record";
type Phase = "idle" | "listening" | "recording" | "transcribing";

export function VoiceInput({ onTranscript }: { onTranscript: (text: string) => void }) {
  const { lang } = useStore();
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  /** null while we are still asking the server whether transcription is on. */
  const [serverDictation, setServerDictation] = useState<boolean | null>(null);

  const recognition = useRef<SpeechRecognitionLike | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const autoStop = useRef<number | null>(null);

  const hasSpeech = useSyncExternalStore(
    noopSubscribe,
    () => getRecognitionCtor() !== null,
    () => false,
  );
  const hasRecorder = useSyncExternalStore(noopSubscribe, canRecord, () => false);

  // Only worth asking when the free route is unavailable. A browser that can do
  // this itself never needs to know whether the server could have.
  useEffect(() => {
    if (hasSpeech || !hasRecorder) return;
    let live = true;
    fetch("/api/transcribe")
      .then((r) => r.json())
      .then((d: { available?: boolean }) => {
        if (live) setServerDictation(Boolean(d.available));
      })
      .catch(() => {
        if (live) setServerDictation(false);
      });
    return () => {
      live = false;
    };
  }, [hasSpeech, hasRecorder]);

  const cleanup = useCallback(() => {
    if (autoStop.current !== null) {
      window.clearTimeout(autoStop.current);
      autoStop.current = null;
    }
    recognition.current?.stop();
    recognition.current = null;
    recorder.current?.stream.getTracks().forEach((t) => t.stop());
    recorder.current = null;
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const mode: Mode = hasSpeech ? "speech" : hasRecorder && serverDictation ? "record" : "none";

  /* ------------------------------------------------------------- on-device */

  const startSpeech = () => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    setError(null);

    const rec = new Ctor();
    rec.lang = lang === "hi" ? "hi-IN" : "en-IN";
    rec.continuous = true;
    rec.interimResults = false;

    rec.onresult = (event) => {
      let text = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }
      if (text.trim()) onTranscript(text.trim());
    };
    rec.onerror = () => {
      setError("The microphone could not be read. Check the permission and try again.");
      setPhase("idle");
    };
    rec.onend = () => setPhase("idle");

    recognition.current = rec;
    rec.start();
    setPhase("listening");
  };

  /* --------------------------------------------------------------- record */

  const startRecording = async () => {
    setError(null);
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError("Microphone permission was refused, so dictation cannot run.");
      return;
    }

    chunks.current = [];
    const rec = new MediaRecorder(stream, pickRecordingType());

    rec.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.current.push(e.data);
    };

    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      const type = rec.mimeType || "audio/webm";
      const blob = new Blob(chunks.current, { type });
      chunks.current = [];
      if (blob.size === 0) {
        setPhase("idle");
        return;
      }

      setPhase("transcribing");
      try {
        const form = new FormData();
        form.append("audio", blob, `complaint.${extensionFor(type)}`);
        form.append("lang", lang);

        const res = await fetch("/api/transcribe", { method: "POST", body: form });
        const data = (await res.json()) as { text?: string; error?: string };

        if (!res.ok || !data.text) {
          setError(data.error ?? "Dictation failed. Please type the complaint instead.");
        } else {
          onTranscript(data.text.trim());
        }
      } catch {
        setError("Dictation could not reach the server. Please type the complaint instead.");
      } finally {
        setPhase("idle");
      }
    };

    recorder.current = rec;
    rec.start();
    setPhase("recording");

    // A forgotten open microphone is both a privacy problem and a cost problem.
    autoStop.current = window.setTimeout(() => {
      if (recorder.current?.state === "recording") recorder.current.stop();
    }, MAX_SECONDS * 1000);
  };

  const stop = () => {
    if (autoStop.current !== null) {
      window.clearTimeout(autoStop.current);
      autoStop.current = null;
    }
    if (phase === "listening") {
      recognition.current?.stop();
      setPhase("idle");
    } else if (phase === "recording") {
      recorder.current?.stop();
    }
  };

  /* ------------------------------------------------------------------ view */

  // No route available, or we are still finding out. Show nothing rather than a
  // button that does nothing when pressed.
  if (mode === "none") return null;

  const busy = phase === "transcribing";
  const active = phase === "listening" || phase === "recording";

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <Button
        type="button"
        variant={active ? "danger" : "secondary"}
        size="sm"
        disabled={busy}
        onClick={active ? stop : mode === "speech" ? startSpeech : startRecording}
        aria-pressed={active}
      >
        {busy ? (
          <Spinner size={16} weight="bold" className="animate-spin" />
        ) : active ? (
          <Stop size={16} weight="fill" />
        ) : (
          <Microphone size={16} weight="bold" />
        )}
        {busy
          ? "Writing it down"
          : phase === "listening"
            ? "Stop"
            : phase === "recording"
              ? "Stop and write it down"
              : "Speak instead"}
      </Button>

      <p
        className="text-xs leading-relaxed text-ink-faint"
        role={error ? "alert" : undefined}
      >
        {error ? (
          <span className="text-bad">{error}</span>
        ) : phase === "recording" ? (
          `Recording. Press stop when you are done, or it stops on its own after ${MAX_SECONDS} seconds.`
        ) : mode === "speech" ? (
          "Your browser does this on its own. The audio never leaves your phone."
        ) : (
          "Your browser cannot do this on its own, so the clip is sent to be written down and is not kept."
        )}
      </p>
    </div>
  );
}
