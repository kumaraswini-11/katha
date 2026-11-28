export { cn } from "cn";

// Derives up to two uppercase initials from a display name or handle.
// Splits on whitespace and common handle separators: "maya.ui" → "MU".
export function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/[\s.\-_]+/)
    .filter(Boolean);

  if (words.length === 0) {
    return "?";
  }

  const [first = "", second = ""] = words;

  if (!second) {
    return first.slice(0, 2).toUpperCase();
  }

  return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
}
