import { dayNotFuture, parseDay } from "@/lib/format";
import { isStatus } from "@/lib/marks";

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").trim().slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("?")) return "/dashboard";
  return value;
}

const BACK_ROOTS = ["/today", "/day", "/week", "/calendar", "/history", "/skipped", "/labels", "/bottles", "/admin/bottles", "/admin/marks"];

export function safeBack(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/today";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("?")) return "/today";
  const allowed = BACK_ROOTS.some((root) => value === root || value.startsWith(`${root}/`));
  return allowed ? value : "/today";
}

export type BottleInput = {
  name: string;
  place: string;
  note: string;
  active: boolean;
};

export function parseBottle(formData: FormData): { ok: true; data: BottleInput } | { ok: false; error: string } {
  const name = cleanText(formData.get("name"), 80);
  const place = cleanText(formData.get("place"), 80);
  const note = cleanText(formData.get("note"), 400);
  const active = formData.get("active") === "on" || formData.get("active") === "true";
  if (name.length < 2) return { ok: false, error: "Enter the name printed on the bottle." };
  return { ok: true, data: { name, place, note, active } };
}

export type MarkInput = {
  bottleId: string;
  day: string;
  status: "taken" | "skipped";
  note: string | null;
};

export function parseMark(formData: FormData): { ok: true; data: MarkInput } | { ok: false; error: string } {
  const bottleId = String(formData.get("bottleId") || "");
  const day = String(formData.get("day") || "");
  const status = String(formData.get("status") || "");
  const note = formData.has("note") ? cleanText(formData.get("note"), 300) : null;
  if (!bottleId) return { ok: false, error: "Choose a bottle." };
  if (!parseDay(day) || !dayNotFuture(day)) return { ok: false, error: "Choose today or an earlier day." };
  if (!isStatus(status)) return { ok: false, error: "Choose taken or skipped." };
  return { ok: true, data: { bottleId, day, status, note } };
}
