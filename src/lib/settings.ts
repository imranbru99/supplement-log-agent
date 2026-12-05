import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function listEnabled() {
  return (await getSetting("listEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, shelfName] = await Promise.all([
    getSetting("companyName", "Bottle List"),
    getSetting("supportEmail", "hello@bottlelist.test"),
    getSetting("shelfName", "Glass shelf"),
  ]);
  return { companyName, supportEmail, shelfName };
}
