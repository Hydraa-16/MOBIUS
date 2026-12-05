/** Joins class names, skipping falsy values. Kept tiny on purpose: the project uses its own CSS, not Tailwind. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
