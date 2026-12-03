import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";

const databasePath = resolve(process.argv[2] ?? fileURLToPath(new URL("./dev.db", import.meta.url)));
if (!existsSync(databasePath)) {
  throw new Error("The database does not exist. Initialise the Prisma schema first.");
}

const prisma = new PrismaClient({ datasourceUrl: `file:${databasePath}` });
try {
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`
      CREATE TABLE IF NOT EXISTS "PackageDraft" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "userId" TEXT NOT NULL,
        "packageId" TEXT,
        "packageUpdatedAt" DATETIME,
        "content" TEXT NOT NULL,
        "section" TEXT NOT NULL,
        "revision" INTEGER NOT NULL DEFAULT 1,
        "updatedAt" DATETIME NOT NULL,
        FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
        FOREIGN KEY ("packageId") REFERENCES "Package" ("id") ON DELETE CASCADE ON UPDATE CASCADE
      )
    `;
    await tx.$executeRaw`
      CREATE INDEX IF NOT EXISTS "PackageDraft_userId_updatedAt_idx" ON "PackageDraft" ("userId", "updatedAt")
    `;
  });
  console.log("Package draft schema ready.");
} finally {
  await prisma.$disconnect();
}
