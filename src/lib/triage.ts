import { CATEGORIES, CATEGORY_BY_ID } from "./catalog";
import type { CategoryId } from "./types";

export interface TriageResult {
  category: CategoryId;
  title: string;
  severity: "routine" | "urgent" | "hazard";
  confidence: number;
  reason: string;
  source: "model" | "fallback";
}

/**
 * Offline classifier.
 *
 * This is not decoration. A citizen standing on a street with two bars of
 * signal, or a reviewer opening the deployed link on a day the model key is
 * missing or rate limited, still has to be able to file a complaint. So the
 * keyword pass is a real fallback that runs entirely on the device, and the UI
 * says plainly which of the two produced the answer.
 */

const HAZARD_WORDS = [
  "sewage", "overflow", "accident", "fell", "child", "children", "school",
  "hospital", "ambulance", "fire", "burning", "smoke", "electric", "shock",
  "deep", "danger", "snake", "dengue", "mosquito",
  "bacche", "bachche", "school ke", "aspatal", "khatra", "girr", "gir gaya",
];

const URGENT_WORDS = [
  "week", "weeks", "month", "days", "smell", "stink", "dark", "night",
  "blocked", "cannot", "unable", "every day", "again",
  // Hinglish, which is how most of these are actually typed.
  "andhera", "andhere", "badbu", "badbo", "roz", "hafte", "mahine",
  "band hai", "nahi aaya", "pareshan", "bahut",
];

/** Hindi and Hinglish terms people actually type, mapped to categories. */
const EXTRA_TERMS: Partial<Record<CategoryId, string[]>> = {
  "garbage-dump": ["kachra", "kooda", "kachara", "gandagi", "waste", "rubbish", "trash", "dump"],
  "bin-overflow": ["dustbin", "bin", "peti", "container", "kachra peti"],
  "road-damage": ["gaddha", "gadda", "pothole", "sadak", "road", "footpath", "tuti"],
  streetlight: ["light", "batti", "khamba", "pole", "andhera", "lamp", "streetlight"],
  "drain-blocked": ["nali", "naali", "nala", "drain", "sewer", "gutter", "manhole", "seepage"],
  waterlogging: ["jalbharav", "paani bhar", "waterlogging", "flood", "logging", "bharav"],
  "water-supply": ["paani nahi", "supply", "tap", "nal", "pipeline", "leakage", "dirty water"],
  "public-toilet": ["toilet", "shauchalay", "sulabh", "urinal", "washroom"],
  "stray-cattle": ["cow", "gaay", "cattle", "dog", "kutta", "awara", "stray", "bull", "saand"],
  "construction-debris": ["malba", "debris", "sand", "ret", "bricks", "gitti", "cement"],
  encroachment: ["encroach", "atikraman", "thela", "stall", "parking", "occupied"],
  "dead-animal": ["dead", "carcass", "mara hua", "mrit"],
};

export function triageOffline(description: string, hintCategory?: CategoryId): TriageResult {
  const text = description.toLowerCase();

  let best: { id: CategoryId; score: number } = { id: "garbage-dump", score: 0 };

  for (const def of CATEGORIES) {
    let score = 0;
    const terms = [
      ...def.label.toLowerCase().split(/\s+/).filter((w) => w.length > 3),
      ...def.aka.flatMap((a) => a.toLowerCase().split(/\s+/)),
      ...(EXTRA_TERMS[def.id] ?? []),
    ];
    for (const term of terms) {
      if (term.length > 2 && text.includes(term)) score += term.includes(" ") ? 3 : 2;
    }
    if (def.id === hintCategory) score += 1;
    if (score > best.score) best = { id: def.id, score };
  }

  const category = best.score > 0 ? best.id : (hintCategory ?? "garbage-dump");

  const severity: TriageResult["severity"] = HAZARD_WORDS.some((w) => text.includes(w))
    ? "hazard"
    : URGENT_WORDS.some((w) => text.includes(w))
      ? "urgent"
      : "routine";

  return {
    category,
    title: suggestTitle(description, category),
    severity,
    confidence: best.score === 0 ? 0.3 : Math.min(0.82, 0.45 + best.score * 0.07),
    reason:
      best.score === 0
        ? "Could not match the description to a category with confidence, so this is a best guess. Please check it."
        : `Matched wording in your description to ${CATEGORY_BY_ID[category].label.toLowerCase()}.`,
    source: "fallback",
  };
}

/**
 * The offline path cannot summarise, so it does not pretend to. Echoing the
 * citizen's own hurried sentence back as a "title" produces a truncated line of
 * Hinglish on the officer's queue; the category label is short, neutral and
 * correct. Their words are kept in full as the description either way.
 */
function suggestTitle(_description: string, category: CategoryId): string {
  return CATEGORY_BY_ID[category].label;
}

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
