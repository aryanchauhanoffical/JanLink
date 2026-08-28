"use client";

import { useRef, useState } from "react";
import { Camera, ImageSquare, X } from "@phosphor-icons/react/dist/ssr";
import { PHOTOS } from "@/lib/photos";
import { useT } from "@/lib/useT";
import { Button, MockTag, Photo, cx } from "./ui";

/**
 * The photograph is the complaint, so this is the first and heaviest step.
 *
 * `capture="environment"` opens the rear camera directly on a phone, which is
 * the path a real user takes. A reviewer on a laptop has no civic problem to
 * hand, so the sample strip exists to let them get through the journey without
 * pretending their webcam is a broken drain.
 */

const SAMPLES = [
  { key: "garbageTemple", label: "Garbage on an open plot" },
  { key: "potholeBig", label: "Pothole in the road" },
  { key: "binOverflow", label: "Overflowing bin" },
  { key: "waterlogging1", label: "Waterlogged street" },
  { key: "cattleRoad", label: "Cattle on the road" },
  { key: "debrisBag", label: "Debris left on the road" },
] as const;

export function PhotoInput({
  value,
  onChange,
  onSampleLabel,
}: {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  onSampleLabel?: (label: string | null) => void;
}) {
  const { t } = useT();
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const read = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError(t("notAnImage"));
      return;
    }
    setBusy(true);
    try {
      const resized = await downscale(file, 1280);
      onChange(resized);
      onSampleLabel?.(null);
    } catch {
      setError(t("couldNotRead"));
    } finally {
      setBusy(false);
    }
  };

  if (value) {
    return (
      <div>
        <div className="relative">
          <Photo src={value} alt="The photograph you are about to file" ratio="4 / 3" />
          <button
            onClick={() => {
              onChange(null);
              onSampleLabel?.(null);
            }}
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-sm"
            aria-label={t("removePhoto")}
          >
            <X size={18} weight="bold" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Button size="lg" onClick={() => cameraRef.current?.click()} disabled={busy}>
          <Camera size={20} weight="bold" />
          {busy ? t("readingPhotoBusy") : t("takePhoto")}
        </Button>
        <Button
          size="lg"
          variant="secondary"
          onClick={() => galleryRef.current?.click()}
          disabled={busy}
        >
          <ImageSquare size={20} weight="bold" />
          {t("choosePhoto")}
        </Button>
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => read(e.target.files?.[0])}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => read(e.target.files?.[0])}
      />

      {error ? (
        <p role="alert" className="mt-3 text-sm font-medium text-bad">
          {error}
        </p>
      ) : null}

      <div className="mt-8 border-t border-line pt-6">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-ink">{t("reviewingOnLaptop")}</p>
          <MockTag>{t("samplePhotos")}</MockTag>
        </div>
        <p className="mt-1.5 text-sm text-ink-soft">{t("pickSample")}</p>
        <ul className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1">
          {SAMPLES.map((s) => (
            <li key={s.key} className="w-36 shrink-0 snap-start">
              <button
                onClick={() => {
                  onChange(PHOTOS[s.key].url);
                  onSampleLabel?.(s.label);
                }}
                className={cx(
                  "group block w-full rounded-[var(--r-md)] border border-line bg-surface p-1.5 text-left transition-colors",
                  "hover:border-accent focus-visible:border-accent",
                )}
              >
                <Photo src={PHOTOS[s.key].url} alt={s.label} ratio="4 / 3" rounded="md" />
                <span className="mt-2 block px-0.5 pb-1 text-xs leading-snug text-ink-soft">
                  {s.label}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * Downscale before anything leaves the device. A modern phone photo is 4 MB and
 * this audience is often on a metered connection, so shipping the original
 * would be rude as well as slow.
 */
async function downscale(file: File, maxEdge: number): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No canvas context");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close?.();
  return canvas.toDataURL("image/jpeg", 0.82);
}
