"use client";

import { useSyncExternalStore } from "react";

/**
 * One clock for the whole page.
 *
 * The ward feed can show a dozen countdowns at once. Giving each of them its
 * own interval means a dozen timers waking a phone's CPU on a loop for no
 * reason, and a dozen chances for them to drift apart and disagree about
 * whether the same complaint is late. This ticks once a minute and every
 * countdown on screen reads from it.
 *
 * The server snapshot is `null`, which is how a countdown renders a stable
 * placeholder rather than a time that would not survive hydration.
 */

let current: Date | null = null;
const listeners = new Set<() => void>();
let timer: number | null = null;

function subscribe(listener: () => void): () => void {
  if (current === null) current = new Date();
  listeners.add(listener);

  if (timer === null) {
    timer = window.setInterval(() => {
      current = new Date();
      for (const l of listeners) l();
    }, 60_000);
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };
}

const getSnapshot = () => current;
const getServerSnapshot = () => null;

/** The current minute, or `null` before the client has taken over. */
export function useNow(): Date | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
