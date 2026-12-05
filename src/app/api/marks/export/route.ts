import { NextResponse } from "next/server";
import { canReadBottles, seesAllBottles } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { isStatus, statusLabel } from "@/lib/marks";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") || "own";
  const status = url.searchParams.get("status") || "";
  const where: Prisma.MarkWhereInput = {};
  if (scope === "all") {
    if (!can(user, "export.bottles") && !seesAllBottles(user)) {
      return new NextResponse("Not allowed", { status: 403 });
    }
  } else if (!canReadBottles(user)) {
    return new NextResponse("Not allowed", { status: 403 });
  } else {
    where.userId = user.id;
  }
  if (status) {
    if (!isStatus(status)) return new NextResponse("Unknown mark", { status: 400 });
    where.status = status;
  }
  const rows = await prisma.mark.findMany({
    where,
    include: {
      user: { select: { name: true, email: true } },
      bottle: { select: { name: true, place: true, active: true } },
    },
    orderBy: [{ day: "desc" }, { markedAt: "desc" }],
  });
  const csv = toCsv([
    ["day", "status", "bottle", "place", "note", "active", "person", "email"],
    ...rows.map((row) => [
      row.day,
      statusLabel(row.status),
      row.bottle.name,
      row.bottle.place,
      row.note,
      row.bottle.active ? "yes" : "no",
      row.user.name,
      row.user.email,
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="bottle-list-marks.csv"',
    },
  });
}
