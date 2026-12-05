import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import type { Prisma } from "@prisma/client";

export function seesAllBottles(user: SessionUser) {
  return can(user, "bottles.read.all");
}

export function canWriteAll(user: SessionUser) {
  return can(user, "bottles.write.all");
}

export function canWriteBottles(user: SessionUser) {
  return can(user, "bottles.write.own") || can(user, "bottles.write.all");
}

export function canReadBottles(user: SessionUser) {
  return can(user, "bottles.read.own") || can(user, "bottles.read.all");
}

export function bottleWhere(user: SessionUser): Prisma.BottleWhereInput {
  return seesAllBottles(user) ? {} : { userId: user.id };
}

export function markWhere(user: SessionUser): Prisma.MarkWhereInput {
  return seesAllBottles(user) ? {} : { userId: user.id };
}

export function canEditBottle(user: SessionUser, ownerId: string) {
  if (canWriteAll(user)) return true;
  return can(user, "bottles.write.own") && user.id === ownerId;
}

export function canViewBottle(user: SessionUser, ownerId: string) {
  if (seesAllBottles(user)) return true;
  return can(user, "bottles.read.own") && user.id === ownerId;
}

export async function resolveOwnerId(actor: SessionUser, requested: string) {
  if (!canWriteAll(actor)) return actor.id;
  const id = requested || actor.id;
  const owner = await prisma.user.findFirst({ where: { id, active: true } });
  return owner?.id ?? null;
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}
