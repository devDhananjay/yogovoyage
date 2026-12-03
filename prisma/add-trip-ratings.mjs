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
  const added = await prisma.$transaction(async (tx) => {
    const columns = await tx.$queryRaw`PRAGMA table_info('PastTrip')`;
    if (!columns.length) {
      throw new Error("PastTrip is missing. Initialise the Prisma schema first.");
    }
    const names = new Set(columns.map((column) => column.name));
    const added = [];

    if (!names.has("rating")) {
      await tx.$executeRaw`
        ALTER TABLE "PastTrip"
        ADD COLUMN "rating" INTEGER CHECK ("rating" BETWEEN 1 AND 5)
      `;
      added.push("rating");
    }
    if (!names.has("review")) {
      await tx.$executeRaw`ALTER TABLE "PastTrip" ADD COLUMN "review" TEXT`;
      added.push("review");
    }
    return added;
  });
  console.log(added.length ? `Trip feedback columns added: ${added.join(", ")}.` : "Trip feedback columns already present.");
} finally {
  await prisma.$disconnect();
}
