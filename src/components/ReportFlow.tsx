"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Sparkle,
  Warning,
} from "@phosphor-icons/react/dist/ssr";
import { CATEGORIES, CATEGORY_BY_ID, DEPARTMENTS } from "@/lib/catalog";
import { CONSTITUENCY_BY_ID, WARD_BY_ID } from "@/lib/geo";
import { addHours, formatDuration } from "@/lib/sla";
import { useStore } from "@/lib/store";
import { triageOffline } from "@/lib/triage";
import { useT } from "@/lib/useT";
import type { CategoryId, Issue } from "@/lib/types";
import { PhotoInput } from "./PhotoInput";
import { VoiceInput } from "./VoiceInput";
import {
  Badge,
  Button,
  Card,
  Field,
  MockTag,
  Photo,
  inputClass,
  cx,
} from "./ui";

type Step = 0 | 1 | 2;

interface Triage {
  category: CategoryId;
  title: string;
  severity: "routine" | "urgent" | "hazard";
  confidence: number;
  reason: string;
  source: "model" | "fallback";
  note?: string;
  /** Set when the model path was tried and failed. See lib/modelErrors.ts. */
  failure?: string;
  retryable?: boolean;
}

const STEP_KEYS = ["stepPhoto", "sayWhatIsWrong", "stepConfirm"] as const;

export function ReportFlow() {
  const router = useRouter();
  const { session, addIssue } = useStore();
  const { t, lang } = useT();

  const [step, setStep] = useState<Step>(0);
  const [photo, setPhoto] = useState<string | null>(null);
  const [sampleLabel, setSampleLabel] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [landmark, setLandmark] = useState("");
  const [triage, setTriage] = useState<Triage | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ward = session ? WARD_BY_ID[session.wardId] : null;
  const constituency = session ? CONSTITUENCY_BY_ID[session.constituencyId] : null;

  async function runTriage() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ description, photo, lang }),
      });
      if (!res.ok) throw new Error("Triage request failed");
      const data = (await res.json()) as Triage;
      setTriage(data);
    } catch {
      // Even the network call is optional: classify here rather than dead-end.
      setTriage({
        ...triageOffline(description),
        failure: "unreachable",
        retryable: true,
        note: "The AI step could not be reached, so this was matched on your device instead. Check the category below before you file.",
      });
    } finally {
      setPending(false);
      setStep(2);
    }
  }

  function submit() {
    if (!triage || !session || !ward) return;
    const def = CATEGORY_BY_ID[triage.category];
    const now = new Date().toISOString();
    const id = `own-${Date.now()}`;

    const issue: Issue = {
      id,
      publicId: `BPL-${new Date().getFullYear()}-${String(
        90000 + Math.floor(Math.random() * 9000),
      )}`,
      title: triage.title,
      description: description || "Filed with a photograph.",
      category: triage.category,
      department: def.department,
      photo: photo ?? "",
      landmark: landmark.trim() || ward.name,
      wardId: ward.id,
      constituencyId: ward.constituencyId,
      reportedBy: session.name,
      reportedByYou: true,
      filedAt: now,
      dueAt: addHours(now, def.slaHours),
      status: "filed",
      escalation: 0,
      upvotes: 0,
      triage: {
        confidence: triage.confidence,
        reason: triage.reason,
        severity: triage.severity,
        source: triage.source,
      },
      timeline: [
        {
          at: now,
          kind: "filed",
          actor: session.name,
          actorRole: "citizen",
          note: "Complaint filed with a photograph.",
          photo: photo ?? undefined,
        },
        {
          at: now,
          kind: "routed",
          actor: "JanLink",
          actorRole: "system",
          note: `Read the photograph and routed it to ${DEPARTMENTS[def.department].name} without asking you to pick a department.`,
        },
      ],
    };

    addIssue(issue);
    router.push(`/track/${id}?new=1`);
  }

  const canLeavePhoto = photo !== null;
  const canLeaveDetails = description.trim().length >= 4 || photo !== null;

  return (
    <div>
      <Stepper step={step} />

      {/* ------------------------------------------------------- step 1 */}
      {step === 0 ? (
        <section aria-labelledby="s1">
          <h1 id="s1" className="text-2xl font-semibold tracking-tight">
            {t("photographTheProblem")}
          </h1>
          <p className="mt-2 leading-relaxed text-ink-soft">{t("photographLead")}</p>

          <div className="mt-6">
            <PhotoInput value={photo} onChange={setPhoto} onSampleLabel={setSampleLabel} />
          </div>

          {sampleLabel ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-ink-faint">
              <MockTag>Sample photo</MockTag>
              Using a stock photograph of: {sampleLabel.toLowerCase()}
            </p>
          ) : null}

          <div className="mt-8 flex justify-end">
            <Button size="lg" disabled={!canLeavePhoto} onClick={() => setStep(1)}>
              {t("next")}
              <ArrowRight size={18} weight="bold" />
            </Button>
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------------- step 2 */}
      {step === 1 ? (
        <section aria-labelledby="s2">
          <h1 id="s2" className="text-2xl font-semibold tracking-tight">
            {t("sayWhatIsWrong")}
          </h1>
          <p className="mt-2 leading-relaxed text-ink-soft">{t("sayWhatLead")}</p>

          <div className="mt-6 space-y-6">
            <Field
              label={t("whatIsTheProblem")}
              hint={t("whatIsTheProblemHint")}
              htmlFor="description"
            >
              <textarea
                id="description"
                rows={4}
                className={cx(inputClass, "resize-y")}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Teen hafte se yahan kachra pada hai, bahut badbu aati hai"
              />
            </Field>

            <VoiceInput
              onTranscript={(spoken) =>
                setDescription((d) => (d ? `${d} ${spoken}` : spoken))
              }
            />

            <Field
              label={t("landmark")}
              hint={t("landmarkHelp")}
              htmlFor="landmark"
              optional
            >
              <input
                id="landmark"
                className={inputClass}
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Opposite the government school gate"
              />
            </Field>

            <div className="flex items-start gap-2 rounded-[var(--r-sm)] border border-dashed border-line-strong bg-sunk px-3 py-2.5">
              <MockTag>Location mocked</MockTag>
              <span className="text-xs leading-snug text-ink-faint">
                A real build reads GPS from the photograph and matches it to a ward boundary. Here
                it comes from the ward you chose.
              </span>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between gap-3">
            <Button variant="ghost" size="lg" onClick={() => setStep(0)}>
              <ArrowLeft size={18} weight="bold" />
              {t("back")}
            </Button>
            <Button size="lg" disabled={!canLeaveDetails || pending} onClick={runTriage}>
              {pending ? t("readingPhoto") : t("continue")}
              {!pending ? <ArrowRight size={18} weight="bold" /> : null}
            </Button>
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------------- step 3 */}
      {step === 2 ? (
        <ConfirmStep
          triage={triage}
          pending={pending}
          photo={photo}
          landmark={landmark.trim() || ward?.name || ""}
          wardLabel={ward ? `Ward ${ward.number}, ${ward.name}` : ""}
          constituencyName={constituency?.name ?? ""}
          onChangeCategory={(category) =>
            setTriage((t) =>
              t
                ? {
                    ...t,
                    category,
                    reason: "You corrected the category.",
                    confidence: 1,
                    source: t.source,
                  }
                : t,
            )
          }
          onBack={() => setStep(1)}
          onSubmit={submit}
          error={error}
          clearError={() => setError(null)}
        />
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

function Stepper({ step }: { step: Step }) {
  const { t } = useT();
  return (
    <ol className="mb-8 flex items-center gap-2" aria-label="Progress">
      {STEP_KEYS.map((key, i) => {
        const state = i < step ? "done" : i === step ? "current" : "todo";
        return (
          <li key={key} className="flex flex-1 items-center gap-2">
            <span
              className={cx(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                state === "done" && "border-accent bg-accent text-accent-on",
                state === "current" && "border-accent bg-accent-soft text-accent",
                state === "todo" && "border-line bg-surface text-ink-faint",
              )}
              aria-current={state === "current" ? "step" : undefined}
            >
              {state === "done" ? <CheckCircle size={16} weight="fill" /> : i + 1}
            </span>
            <span
              className={cx(
                "hidden text-sm font-medium sm:block",
                state === "todo" ? "text-ink-faint" : "text-ink",
              )}
            >
              {t(key)}
            </span>
            {i < STEP_KEYS.length - 1 ? (
              <span className="ml-1 h-px flex-1 bg-line" aria-hidden />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

function ConfirmStep({
  triage,
  pending,
  photo,
  landmark,
  wardLabel,
  constituencyName,
  onChangeCategory,
  onBack,
  onSubmit,
  error,
  clearError,
}: {
  triage: Triage | null;
  pending: boolean;
  photo: string | null;
  landmark: string;
  wardLabel: string;
  constituencyName: string;
  onChangeCategory: (c: CategoryId) => void;
  onBack: () => void;
  onSubmit: () => void;
  error: string | null;
  clearError: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const { t } = useT();

  if (pending || !triage) {
    return (
      <section>
        <h1 className="text-2xl font-semibold tracking-tight">{t("readingPhoto")}</h1>
        <p className="mt-2 text-ink-soft">{t("checkLead")}</p>
        <div className="mt-6 space-y-3">
          <div className="h-32 animate-pulse rounded-[var(--r-lg)] bg-sunk" />
          <div className="h-20 animate-pulse rounded-[var(--r-lg)] bg-sunk" />
        </div>
      </section>
    );
  }

  const def = CATEGORY_BY_ID[triage.category];
  const dept = DEPARTMENTS[def.department];
  const lowConfidence = triage.confidence < 0.6;

  return (
    <section aria-labelledby="s3">
      <h1 id="s3" className="text-2xl font-semibold tracking-tight">
        {t("checkBeforeItGoes")}
      </h1>
      <p className="mt-2 leading-relaxed text-ink-soft">{t("checkLead")}</p>

      <Card className="mt-6 overflow-hidden">
        {photo ? <Photo src={photo} alt="The photograph you are filing" ratio="16 / 9" rounded="none" /> : null}

        <div className="space-y-5 p-5">
          <div>
            <p className="text-xs font-medium text-ink-faint">{t("complaintLabel")}</p>
            <p className="mt-1 text-lg font-semibold leading-snug text-ink">{triage.title}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">{def.label}</Badge>
            {triage.severity === "hazard" ? (
              <Badge tone="bad">
                <Warning size={13} weight="fill" />
                {t("treatedHazard")}
              </Badge>
            ) : triage.severity === "urgent" ? (
              <Badge tone="warn">{t("urgent")}</Badge>
            ) : null}
            <button
              onClick={() => setEditing((e) => !e)}
              className="text-sm font-medium text-accent underline-offset-4 hover:underline"
            >
              {editing ? t("keepThis") : t("notRight")}
            </button>
          </div>

          {editing ? (
            <Field label={t("chooseRightCategory")} htmlFor="cat">
              <select
                id="cat"
                className={inputClass}
                value={triage.category}
                onChange={(e) => {
                  onChangeCategory(e.target.value as CategoryId);
                  setEditing(false);
                }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Field>
          ) : null}

          <div className="rounded-[var(--r-md)] border border-line bg-sunk p-4">
            <p className="flex items-center gap-2 text-xs font-medium text-ink-faint">
              <Sparkle size={14} weight="fill" />
              {triage.source === "model" ? t("readByModel") : t("matchedOnDevice")}
              {lowConfidence ? (
                <span className="text-warn">low confidence, please check</span>
              ) : null}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{triage.reason}</p>
            {triage.note ? (
              triage.failure ? (
                <p className="mt-3 flex items-start gap-2 rounded-[var(--r-sm)] border border-warn-line bg-warn-soft px-3 py-2.5 text-xs leading-relaxed text-warn">
                  <Warning size={14} weight="fill" className="mt-0.5 shrink-0" />
                  <span>{triage.note}</span>
                </p>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-ink-faint">{triage.note}</p>
              )
            ) : null}
          </div>

          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-ink-faint">{t("goesTo")}</dt>
              <dd className="font-medium text-ink">{dept.name}</dd>
            </div>
            <div>
              <dt className="text-ink-faint">{t("mustBeFixedWithin")}</dt>
              <dd className="font-medium text-ink">{formatDuration(def.slaHours)}</dd>
            </div>
            <div>
              <dt className="text-ink-faint">{t("locationLabel")}</dt>
              <dd className="font-medium text-ink">{landmark}</dd>
            </div>
            <div>
              <dt className="text-ink-faint">{t("countsAgainst")}</dt>
              <dd className="font-medium text-ink">
                {wardLabel}
                <span className="block font-normal text-ink-faint">{constituencyName}</span>
              </dd>
            </div>
          </dl>

          {def.proofRequired ? (
            <p className="rounded-[var(--r-sm)] border border-ok-line bg-ok-soft px-3 py-2.5 text-sm leading-snug text-ok">
              {t("proofPromise")}
            </p>
          ) : null}
        </div>
      </Card>

      {error ? (
        <p role="alert" className="mt-4 text-sm font-medium text-bad" onAnimationEnd={clearError}>
          {error}
        </p>
      ) : null}

      <div className="mt-8 flex items-center justify-between gap-3">
        <Button variant="ghost" size="lg" onClick={onBack}>
          <ArrowLeft size={18} weight="bold" />
          {t("back")}
        </Button>
        <Button size="lg" onClick={onSubmit}>
          {t("submit")}
        </Button>
      </div>
    </section>
  );
}
