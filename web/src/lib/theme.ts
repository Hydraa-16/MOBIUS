// Light is the default theme; dark is for projector and night use. Persisted per viewer.
export type Theme = "light" | "dark";
const KEY = "mobius.theme";

export function readTheme(): Theme {
  try {
    const v = window.localStorage.getItem(KEY);
    if (v === "light" || v === "dark") return v;
  } catch {
    /* storage unavailable */
  }
  return "light";
}

export function applyTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "dark" ? "#0b0c0c" : "#eef0ed");
  try {
    window.localStorage.setItem(KEY, t);
  } catch {
    /* storage unavailable */
  }
}
