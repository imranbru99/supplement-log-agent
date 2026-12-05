import { NextResponse } from "next/server";
import { canReadBottles, seesAllBottles } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") || "own";
  const where: Prisma.BottleWhereInput = {};
  if (scope === "all") {
    if (!can(user, "export.bottles") && !seesAllBottles(user)) {
      return new NextResponse("Not allowed", { status: 403 });
    }
  } else if (!canReadBottles(user)) {
    return new NextResponse("Not allowed", { status: 403 });
  } else {
    where.userId = user.id;
  }
  const rows = await prisma.bottle.findMany({
    where,
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ user: { name: "asc" } }, { name: "asc" }],
  });
  const csv = toCsv([
    ["bottle", "place", "note", "active", "person", "email"],
    ...rows.map((row) => [row.name, row.place, row.note, row.active ? "yes" : "no", row.user.name, row.user.email]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="bottle-list-names.csv"',
    },
  });
}
