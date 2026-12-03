import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";

const localDatabase = fileURLToPath(new URL("./dev.db", import.meta.url));
const databasePath = resolve(process.argv[2] ?? localDatabase);
if (!existsSync(databasePath)) {
  throw new Error("The database does not exist. Initialise the Prisma schema first.");
}

const prisma = new PrismaClient({ datasourceUrl: `file:${databasePath}` });
try {
  await prisma.$transaction(async (tx) => {
    const columns = await tx.$queryRaw`PRAGMA table_info('Package')`;
    if (!columns.length) {
      throw new Error("Package is missing. Initialise the Prisma schema first.");
    }
    if (!columns.some((column) => column.name === "detailContent")) {
      await tx.$executeRaw`ALTER TABLE "Package" ADD COLUMN "detailContent" TEXT`;
    }
    await tx.$executeRaw`
      CREATE TABLE IF NOT EXISTS "SiteVisitor" ("id" TEXT NOT NULL PRIMARY KEY)
    `;
  });
  console.log("Package detail and visitor schema ready.");
} finally {
  await prisma.$disconnect();
}
