"use client";

import { useSyncExternalStore } from "react";
import { Desktop, Moon, Sun } from "@phosphor-icons/react/dist/ssr";
import { cx } from "./ui";

export type Theme = "light" | "dark" | "system";

const STORAGE_KEY = "janlink.theme";

/**
 * Three states, not two.
 *
 * A two-way switch has no way to say "follow my phone", which is what most
 * people actually want and what the site does before anyone touches this. So
 * "system" is a real option and it is the default.
 *
 * The applied value lives on the document element as `data-theme`, matching the
 * CSS in globals.css: the OS preference wins unless an explicit choice
 * overrides it.
 */

let current: Theme = "system";
let started = false;
const listeners = new Set<() => void>();

function read(): Theme {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    // Storage can be unavailable in a private window or a locked-down webview.
  }
  return "system";
}

function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
}

function subscribe(listener: () => void): () => void {
  if (!started) {
    current = read();
    started = true;
  }
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getSnapshot = () => current;
const getServerSnapshot = (): Theme => "system";

export function setTheme(theme: Theme) {
  current = theme;
  apply(theme);
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Preference simply will not persist. The page still switches.
  }
  for (const l of listeners) l();
}

const OPTIONS: { id: Theme; label: string; Icon: typeof Sun }[] = [
  { id: "light", label: "Light", Icon: Sun },
  { id: "system", label: "System", Icon: Desktop },
  { id: "dark", label: "Dark", Icon: Moon },
];

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className={cx(
        "flex items-center rounded-full border border-line bg-surface p-0.5",
        className,
      )}
    >
      {OPTIONS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => setTheme(id)}
          aria-pressed={theme === id}
          title={label}
          className={cx(
            "flex h-7 w-7 items-center justify-center rounded-full transition-colors",
            theme === id
              ? "bg-accent text-accent-on"
              : "text-ink-faint hover:text-ink",
          )}
        >
          <Icon size={14} weight={theme === id ? "fill" : "regular"} />
          <span className="sr-only">{label}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * Runs before first paint so a reader who chose dark never sees a white flash.
 * Deliberately tiny and dependency-free: it is inlined into the document head.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t)}}catch(e){}})();`;
