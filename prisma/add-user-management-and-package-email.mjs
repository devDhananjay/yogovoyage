import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";

const databasePath = resolve(process.argv[2] ?? fileURLToPath(new URL("./dev.db", import.meta.url)));
if (!existsSync(databasePath)) throw new Error("Initialise the Prisma database first.");

const prisma = new PrismaClient({ datasourceUrl: `file:${databasePath}` });
try {
  await prisma.$transaction(async (tx) => {
    const users = new Set((await tx.$queryRaw`PRAGMA table_info('User')`).map(({ name }) => name));
    const packages = new Set((await tx.$queryRaw`PRAGMA table_info('Package')`).map(({ name }) => name));
    if (!users.size || !packages.size) throw new Error("The user and package tables are required.");
    if (!users.has("active")) await tx.$executeRaw`ALTER TABLE "User" ADD COLUMN "active" BOOLEAN NOT NULL DEFAULT true`;
    if (!users.has("sessionVersion")) await tx.$executeRaw`ALTER TABLE "User" ADD COLUMN "sessionVersion" INTEGER NOT NULL DEFAULT 0`;
    if (!users.has("packageEmailOptIn")) await tx.$executeRaw`ALTER TABLE "User" ADD COLUMN "packageEmailOptIn" BOOLEAN NOT NULL DEFAULT false`;
    if (!packages.has("firstPublishedAt")) {
      await tx.$executeRaw`ALTER TABLE "Package" ADD COLUMN "firstPublishedAt" DATETIME`;
      // Announcements start with newly added packages.
      await tx.$executeRaw`UPDATE "Package" SET "firstPublishedAt" = "createdAt"`;
    }
    await tx.$executeRaw`
      CREATE TABLE IF NOT EXISTS "PackageEmail" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "packageId" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "email" TEXT NOT NULL,
        "subject" TEXT NOT NULL,
        "html" TEXT NOT NULL,
        "text" TEXT NOT NULL,
        "unsubscribeUrl" TEXT NOT NULL,
        "status" TEXT NOT NULL DEFAULT 'pending',
        "attempts" INTEGER NOT NULL DEFAULT 0,
        "availableAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "sentAt" DATETIME,
        FOREIGN KEY ("packageId") REFERENCES "Package" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
        FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
      )
    `;
    await tx.$executeRaw`CREATE UNIQUE INDEX IF NOT EXISTS "PackageEmail_packageId_userId_key" ON "PackageEmail" ("packageId", "userId")`;
    await tx.$executeRaw`CREATE INDEX IF NOT EXISTS "PackageEmail_status_availableAt_idx" ON "PackageEmail" ("status", "availableAt")`;
  });
  console.log("User management and package email schema ready.");
} finally {
  await prisma.$disconnect();
}
