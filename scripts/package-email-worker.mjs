import { readFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import { parseEnv } from "node:util";
import { PrismaClient } from "@prisma/client";
import nodemailer from "nodemailer";

const source = process.env.PACKAGE_MAIL_ENV_FILE;
const providerEnv = source ? parseEnv(readFileSync(source, "utf8")) : {};
const setting = (name) => (process.env[name] ?? providerEnv[name])?.trim();
const host = setting("SMTP_HOST");
const username = setting("SMTP_USER");
const password = setting("SMTP_PASSWORD") || setting("SMTP_PASS");
const port = Number(setting("SMTP_PORT") || "465");
if (!host || !username || !password) throw new Error("Configure SMTP for package announcements.");

const transporter = nodemailer.createTransport({
  host, port,
  secure: setting("SMTP_SECURE") === "true" || port === 465,
  requireTLS: port === 587,
  auth: { user: username, pass: password },
  connectionTimeout: 8000,
  greetingTimeout: 8000,
  socketTimeout: 15000,
});

const prisma = new PrismaClient();
const maxAttempts = 5;
const pollInterval = 6000;
let stopping = false;
for (const signal of ["SIGTERM", "SIGINT"]) process.on(signal, () => { stopping = true; });

async function deliver(id) {
  const now = new Date();
  const claim = await prisma.packageEmail.updateMany({
    where: { id, status: "pending", availableAt: { lte: now }, attempts: { lt: maxAttempts } },
    data: { availableAt: new Date(now.getTime() + 120_000), attempts: { increment: 1 } },
  });
  if (!claim.count) {
    await prisma.packageEmail.updateMany({
      where: { id, status: "pending", availableAt: { lte: now }, attempts: { gte: maxAttempts } },
      data: { status: "failed" },
    });
    return;
  }

  const email = await prisma.packageEmail.findUnique({
    where: { id },
    include: {
      user: { select: { active: true, email: true, packageEmailOptIn: true } },
      package: { select: { published: true } },
    },
  });
  if (!email) return;
  if (!email.user.active || !email.user.packageEmailOptIn || email.user.email !== email.email || !email.package.published) {
    await prisma.packageEmail.updateMany({ where: { id }, data: { status: "skipped" } });
    return;
  }

  try {
    await transporter.sendMail({
      from: { name: "Yogo Voyage", address: setting("SMTP_FROM") || setting("EMAIL_FROM") || username },
      replyTo: "info@yogovoyage.com",
      to: email.email,
      subject: email.subject,
      text: email.text,
      html: email.html,
      messageId: `<package-${id}@yogovoyage.com>`,
      headers: {
        "List-Unsubscribe": `<${email.unsubscribeUrl}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    });
  } catch (error) {
    const permanent = error.responseCode >= 500 && error.responseCode < 600;
    await prisma.packageEmail.updateMany({
      where: { id },
      data: {
        status: permanent || email.attempts >= maxAttempts ? "failed" : "pending",
        availableAt: new Date(Date.now() + 60_000 * 2 ** (email.attempts - 1)),
      },
    });
    console.error("[package mail] Send failed", { id, code: error.code || error.name });
    return;
  }
  await prisma.packageEmail.updateMany({ where: { id }, data: { status: "sent", sentAt: new Date() } });
}

console.log("[package mail] Worker ready");
try {
  while (!stopping) {
    try {
      const pending = await prisma.packageEmail.findMany({
        where: { status: "pending", availableAt: { lte: new Date() } },
        orderBy: { availableAt: "asc" },
        select: { id: true },
        take: 10,
      });
      for (const { id } of pending) {
        if (stopping) break;
        await deliver(id);
      }
    } catch (error) {
      console.error("[package mail] Queue check failed", error.code || error.name);
    }
    if (!stopping) await delay(pollInterval);
  }
} finally {
  transporter.close();
  await prisma.$disconnect();
}
