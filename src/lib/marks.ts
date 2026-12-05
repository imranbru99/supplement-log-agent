import type { MarkStatus } from "@/lib/types";

export const MARKS: Array<{ key: MarkStatus; label: string }> = [
  { key: "taken", label: "Taken" },
  { key: "skipped", label: "Skipped" },
];

export function isStatus(value: string): value is MarkStatus {
  return value === "taken" || value === "skipped";
}

export function statusLabel(value: string) {
  if (value === "taken") return "Taken";
  if (value === "skipped") return "Skipped";
  return "Open";
}
