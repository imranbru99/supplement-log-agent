import bcrypt from "bcryptjs";
import { ADVICE } from "../src/lib/advice";
import { prisma } from "../src/lib/db";
import { enqueueBottleDay, processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.mark.deleteMany();
  await prisma.bottle.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Bottle List install, including role permissions, account deletion, and every shelf.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Office desk. Edit shelves, run BOTTLE_DAY, and manage the journal. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Personal shelf. Keep your own bottle names and mark each day taken or skipped.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@bottlelist.test",
      passwordHash: adminHash,
      name: "Leila Cho",
      phone: "415-555-0168",
      address: "18 Glass Alley, Oakland",
      roleId: adminRole.id,
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@bottlelist.test",
      passwordHash: staffHash,
      name: "Marcus Adeyemi",
      phone: "415-555-0133",
      address: "18 Glass Alley, Oakland",
      roleId: staffRole.id,
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@bottlelist.test",
      passwordHash: userHash,
      name: "Hana Iqbal",
      phone: "415-555-0190",
      address: "9 Orchard Steps, Oakland",
      roleId: userRole.id,
    },
  });

  const vitamin = await prisma.bottle.create({
    data: {
      userId: member.id,
      name: "Vitamin D",
      place: "Kitchen cupboard",
      note: "Green cap. The name Hana already keeps at home.",
    },
  });
  const fish = await prisma.bottle.create({
    data: {
      userId: member.id,
      name: "Fish oil",
      place: "Travel pouch",
      note: "Amber bottle. Listed because it is already in the pouch.",
    },
  });

  await prisma.mark.create({
    data: {
      userId: member.id,
      bottleId: vitamin.id,
      day: "2026-12-04",
      status: "taken",
      note: "Marked from the kitchen cupboard.",
      markedAt: new Date(2026, 11, 4, 8, 10),
    },
  });
  await prisma.mark.create({
    data: {
      userId: member.id,
      bottleId: fish.id,
      day: "2026-12-04",
      status: "skipped",
      note: "Left the pouch at home.",
      markedAt: new Date(2026, 11, 4, 8, 12),
    },
  });
  await prisma.mark.create({
    data: {
      userId: member.id,
      bottleId: vitamin.id,
      day: "2026-12-05",
      status: "taken",
      note: "",
      markedAt: new Date(2026, 11, 5, 7, 40),
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Bottle List" },
      { key: "supportEmail", value: "hello@bottlelist.test" },
      { key: "shelfName", value: "Glass shelf" },
      { key: "listEnabled", value: "true" },
    ],
  });

  const bottleCount = await prisma.bottle.count();
  if (bottleCount !== 2) throw new Error(`Expected two bottles, found ${bottleCount}.`);

  await enqueueBottleDay(admin.id, { userId: member.id, day: "2026-12-04" });
  const summary = await processDueJobs();
  if (summary.failed) throw new Error("Seeded BOTTLE_DAY failed.");
  const done = await prisma.job.findFirst({ where: { type: "BOTTLE_DAY", status: "completed" } });
  if (!done?.result.includes("1 taken, 1 skipped, 0 still open.")) {
    throw new Error(`Unexpected day tally: ${done?.result || "missing"}`);
  }
  if (!done.result.includes("listEnabled is on")) throw new Error("Day close did not honor listEnabled.");

  const notice = await prisma.notification.findFirst({ where: { userId: member.id } });
  if (!notice?.body.includes(ADVICE)) throw new Error("Day notice is missing the clinician line.");

  const later = new Date();
  later.setDate(later.getDate() + 3);
  await enqueueBottleDay(admin.id, { userId: member.id, day: "2026-12-08" }, later);
  const waiting = await prisma.job.count({ where: { status: "pending", type: "BOTTLE_DAY" } });
  if (waiting !== 1) throw new Error("Expected one future BOTTLE_DAY to stay pending.");

  const staffPerms = await prisma.rolePermission.findMany({
    where: { roleId: staffRole.id },
    include: { permission: true },
  });
  const staffKeys = new Set(staffPerms.map((row) => row.permission.key));
  if (staffKeys.has("users.delete") || staffKeys.has("roles.write")) {
    throw new Error("Staff role must not edit roles or delete accounts.");
  }

  await prisma.contactMessage.create({
    data: {
      name: "Mira Ellison",
      email: "mira@example.com",
      subject: "Where is the only advice line?",
      message: "I want to confirm the shelf says to ask a clinician or pharmacist before changing the list, and that it never fills in an amount.",
      userId: member.id,
    },
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "a-bottle-is-a-name",
        title: "A bottle is a name, not a plan",
        excerpt: "The shelf stores the name you type, the place you keep the container, and an optional note. It does not fill in an amount.",
        authorName: "Leila Cho",
        published: true,
        publishedAt: new Date(2026, 10, 12, 9, 0),
        content: article([
          "Bottle List keeps the words you type. A row has a name, a place such as a cupboard or a pouch, and a note so two similar containers stay distinct.",
          "There is no amount field. The desk will not invent a product you did not write down, and it will not turn a name into a schedule.",
          "If a name should come off the shelf, that decision sits outside the software. Ask your clinician or pharmacist before changing this list.",
        ]),
      },
      {
        slug: "taken-and-skipped",
        title: "Taken and skipped are marks",
        excerpt: "Taken means you marked the name for that day. Skipped means you marked that you did not. Open means there is no mark yet.",
        authorName: "Leila Cho",
        published: true,
        publishedAt: new Date(2026, 10, 20, 9, 0),
        content: article([
          "Each active name can hold one mark per calendar day. A second save replaces the first. Clear removes the mark and the day is open again.",
          "Skipped is not a rule for tomorrow. It is the word you chose for that date. The week grid and the calendar read the same marks. They do not create new ones.",
          "The history page can filter to taken or skipped. Exporting CSV keeps the day, the status, and the bottle name.",
        ]),
      },
      {
        slug: "list-enabled-and-bottle-day",
        title: "What BOTTLE_DAY does",
        excerpt: "The job counts taken, skipped, and still-open names. listEnabled decides whether that count becomes a notice.",
        authorName: "Marcus Adeyemi",
        published: true,
        publishedAt: new Date(2026, 11, 1, 9, 0),
        content: article([
          "Close a day from the day board, or enqueue BOTTLE_DAY from the office. The payload is a person and a calendar day. The job does not rewrite marks.",
          "When listEnabled is on, the result is a tally and, if the person wants notices, a shelf note. The note repeats the counts and the one sentence about changing the list.",
          "When listEnabled is off, the job completes with a skip. Stored marks stay as they were, and no notice is written.",
        ]),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Mira Ellison",
        role: "Household member",
        quote: "I keep the cupboard names in Bottle List so a pharmacist visit starts from a list I already made.",
        sortOrder: 1,
      },
      {
        name: "Jonah Pell",
        role: "Front desk",
        quote: "The office can see the shelves without editing roles. That split is what we wanted.",
        sortOrder: 2,
      },
      {
        name: "Ruth Abebe",
        role: "Member",
        quote: "Taken and skipped are the only two marks. I was glad there was no amount field.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Glass",
        price: "$0",
        period: "for a personal shelf",
        description: "One member shelf for names you already take, with day marks and your own CSV.",
        features: "Own bottle names|Taken and skipped marks|Personal CSV",
        sortOrder: 1,
      },
      {
        name: "Cupboard",
        price: "$8",
        period: "per month",
        description: "A household install with more than one shelf and a shared office view of names.",
        features: "Several shelves|Week and calendar|Name cards",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Front desk",
        price: "$24",
        period: "per month",
        description: "Staff tools for jobs, the journal, and the audit. Account deletion stays with an admin.",
        features: "BOTTLE_DAY queue|Journal and quotes|Audit log",
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.create({
    data: {
      name: "Glass bottle mark",
      path: "/brand/bottle.svg",
      mime: "image/svg+xml",
      note: "White tile with a green bottle. Used as the public mark.",
    },
  });
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
