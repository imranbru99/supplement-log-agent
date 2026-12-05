import { ADVICE } from "@/lib/advice";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { parseDay } from "@/lib/format";
import { listEnabled } from "@/lib/settings";

export const BOTTLE_DAY = "BOTTLE_DAY";

type DayPayload = { userId?: string; day?: string };

function parsePayload(payload: string): DayPayload {
  try {
    const parsed = JSON.parse(payload) as DayPayload;
    return {
      userId: typeof parsed.userId === "string" ? parsed.userId : undefined,
      day: typeof parsed.day === "string" ? parsed.day : undefined,
    };
  } catch {
    return {};
  }
}

export async function applyBottleDay(payload: string, actorId: string | null) {
  const parsed = parsePayload(payload);
  if (!parsed.userId || !parsed.day || !parseDay(parsed.day)) {
    throw new Error("BOTTLE_DAY needs a userId and a day in YYYY-MM-DD form.");
  }
  const person = await prisma.user.findUnique({
    where: { id: parsed.userId },
    select: { id: true, email: true, notifyOnDay: true },
  });
  if (!person) throw new Error("That person is no longer on this install.");

  const enabled = await listEnabled();
  if (!enabled) {
    await writeAudit(
      actorId,
      "bottle.day.skip",
      "User",
      person.id,
      `Skipped ${parsed.day} for ${person.email} because listEnabled is off.`,
    );
    return `Skipped ${person.email} on ${parsed.day} because listEnabled is off. Marks were left unchanged.`;
  }

  const [bottles, marks] = await Promise.all([
    prisma.bottle.findMany({ where: { userId: person.id, active: true }, select: { id: true } }),
    prisma.mark.findMany({ where: { userId: person.id, day: parsed.day }, select: { bottleId: true, status: true } }),
  ]);
  const marked = new Set(marks.map((mark) => mark.bottleId));
  const activeIds = new Set(bottles.map((bottle) => bottle.id));
  const taken = marks.filter((mark) => mark.status === "taken" && activeIds.has(mark.bottleId)).length;
  const skipped = marks.filter((mark) => mark.status === "skipped" && activeIds.has(mark.bottleId)).length;
  const open = bottles.filter((bottle) => !marked.has(bottle.id)).length;
  const tally = `${taken} taken, ${skipped} skipped, ${open} still open.`;

  if (person.notifyOnDay) {
    await prisma.notification.create({
      data: {
        userId: person.id,
        title: `Shelf note for ${parsed.day}`,
        body: `${tally} ${ADVICE}`,
      },
    });
  }
  await writeAudit(actorId, "bottle.day", "User", person.id, `${parsed.day} for ${person.email}: ${tally}`);
  return `Closed ${parsed.day} for ${person.email}: ${tally} listEnabled is on. Marks were not rewritten.`;
}

async function samePending(payload: DayPayload) {
  const pending = await prisma.job.findMany({
    where: { type: BOTTLE_DAY, status: "pending" },
    select: { payload: true },
  });
  return pending.some((job) => {
    const parsed = parsePayload(job.payload);
    return parsed.userId === payload.userId && parsed.day === payload.day;
  });
}

export async function enqueueBottleDay(createdById: string, payload: DayPayload, runAt = new Date()) {
  if (!payload.userId || !payload.day) return null;
  if (await samePending(payload)) return null;
  return prisma.job.create({
    data: {
      type: BOTTLE_DAY,
      payload: JSON.stringify({ userId: payload.userId, day: payload.day }),
      status: "pending",
      runAt,
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      if (job.type !== BOTTLE_DAY) {
        throw new Error(`No handler is registered for job type ${job.type}.`);
      }
      const result = await applyBottleDay(job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
