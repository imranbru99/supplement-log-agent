"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditBottle, canWriteBottles, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueBottleDay } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { dayNotFuture, parseDay } from "@/lib/format";
import { parseBottle, parseMark, safeBack } from "@/lib/validators";
import { requireUser } from "@/server/session";

function refreshShelf() {
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/day");
  revalidatePath("/week");
  revalidatePath("/calendar");
  revalidatePath("/history");
  revalidatePath("/skipped");
  revalidatePath("/bottles");
  revalidatePath("/labels");
  revalidatePath("/admin");
  revalidatePath("/admin/bottles");
  revalidatePath("/admin/marks");
}

export async function saveBottle(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteBottles(actor)) return { error: "You cannot edit this shelf." };
  const parsed = parseBottle(formData);
  if (!parsed.ok) return { error: parsed.error };
  const office = formData.get("office") === "1";
  const id = String(formData.get("id") || "");
  const requested = String(formData.get("userId") || "");

  if (id) {
    const existing = await prisma.bottle.findUnique({ where: { id } });
    if (!existing || !canEditBottle(actor, existing.userId)) return { error: "That bottle is not on a shelf you can edit." };
    let userId = existing.userId;
    if (requested && requested !== existing.userId) {
      const resolved = await resolveOwnerId(actor, requested);
      if (!resolved) return { error: "Choose a person for this bottle." };
      userId = resolved;
    }
    await prisma.bottle.update({
      where: { id },
      data: { ...parsed.data, userId },
    });
    await writeAudit(actor.id, "bottle.update", "Bottle", id, parsed.data.name);
    refreshShelf();
    redirect(office ? `/admin/bottles/${id}?saved=1` : `/bottles/${id}?saved=1`);
  }

  const ownerId = await resolveOwnerId(actor, requested || actor.id);
  if (!ownerId) return { error: "Choose a person for this bottle." };
  const created = await prisma.bottle.create({
    data: { ...parsed.data, userId: ownerId },
  });
  await writeAudit(actor.id, "bottle.create", "Bottle", created.id, parsed.data.name);
  refreshShelf();
  redirect(office ? `/admin/bottles/${created.id}?saved=1` : `/bottles/${created.id}?saved=1`);
}

export async function removeBottle(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const office = formData.get("office") === "1";
  const bottle = await prisma.bottle.findUnique({ where: { id } });
  if (!bottle || !canEditBottle(actor, bottle.userId)) redirect(office ? "/admin/bottles" : "/bottles");
  if (formData.get("confirm") !== "on") {
    redirect(office ? `/admin/bottles/${id}?error=confirm` : `/bottles/${id}?error=confirm`);
  }
  await prisma.bottle.delete({ where: { id } });
  await writeAudit(actor.id, "bottle.delete", "Bottle", id, `Removed ${bottle.name}.`);
  refreshShelf();
  redirect(office ? "/admin/bottles?saved=1" : "/bottles?saved=1");
}

export async function saveMark(formData: FormData) {
  const actor = await requireUser();
  const back = safeBack(formData.get("back"));
  const parsed = parseMark(formData);
  if (!parsed.ok) redirect(`${back}?error=mark`);
  const bottle = await prisma.bottle.findUnique({ where: { id: parsed.data.bottleId } });
  if (!bottle || !bottle.active || !canEditBottle(actor, bottle.userId)) redirect(`${back}?error=bottle`);

  const mark = await prisma.mark.upsert({
    where: { bottleId_day: { bottleId: bottle.id, day: parsed.data.day } },
    update: {
      status: parsed.data.status,
      markedAt: new Date(),
      userId: bottle.userId,
      ...(parsed.data.note != null ? { note: parsed.data.note } : {}),
    },
    create: {
      bottleId: bottle.id,
      userId: bottle.userId,
      day: parsed.data.day,
      status: parsed.data.status,
      note: parsed.data.note ?? "",
      markedAt: new Date(),
    },
  });
  await writeAudit(actor.id, "mark.save", "Mark", mark.id, `${bottle.name} ${parsed.data.day} ${parsed.data.status}.`);
  refreshShelf();
  const join = back.includes("?") ? "&" : "?";
  redirect(`${back}${join}saved=1&day=${parsed.data.day}`);
}

export async function clearMark(formData: FormData) {
  const actor = await requireUser();
  const back = safeBack(formData.get("back"));
  const bottleId = String(formData.get("bottleId") || "");
  const day = String(formData.get("day") || "");
  const bottle = await prisma.bottle.findUnique({ where: { id: bottleId } });
  if (!bottle || !canEditBottle(actor, bottle.userId) || !parseDay(day)) redirect(`${back}?error=mark`);
  const mark = await prisma.mark.findUnique({ where: { bottleId_day: { bottleId, day } } });
  if (mark) {
    await prisma.mark.delete({ where: { id: mark.id } });
    await writeAudit(actor.id, "mark.clear", "Mark", mark.id, `Cleared ${bottle.name} on ${day}.`);
  }
  refreshShelf();
  redirect(`${back}?saved=1&day=${day}`);
}

export async function closeDay(formData: FormData) {
  const actor = await requireUser();
  if (!canWriteBottles(actor)) redirect("/forbidden");
  const day = String(formData.get("day") || "");
  const requested = String(formData.get("userId") || actor.id);
  if (!parseDay(day) || !dayNotFuture(day)) redirect("/day?error=day");
  const ownerId = await resolveOwnerId(actor, requested);
  if (!ownerId) redirect("/day?error=bottle");
  const job = await enqueueBottleDay(actor.id, { userId: ownerId, day });
  await writeAudit(actor.id, "job.enqueue", "Job", job?.id ?? null, `BOTTLE_DAY for ${day}.`);
  revalidatePath("/admin/jobs");
  revalidatePath("/day");
  redirect(job ? `/day?saved=1&day=${day}` : `/day?saved=queued&day=${day}`);
}
