"use client";

import { useCallback } from "react";
import { translate, type StringKey } from "./i18n";
import { useStore } from "./store";

/**
 * Translation for the citizen journey.
 *
 * Deliberately a function call rather than a build-time extraction: the app is
 * small, the dictionary is one flat file, and a missing key is visible
 * immediately instead of silently falling back in production.
 */
export function useT() {
  const { lang } = useStore();
  const t = useCallback((key: StringKey) => translate(key, lang), [lang]);
  return { t, lang, isHindi: lang === "hi" };
}
