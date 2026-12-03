import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Package, Prisma } from "@prisma/client";
import { formatPrice } from "@/data/company";
import { prisma } from "./db";
import type { SiteCompany } from "./site-settings";

const site = "https://yogovoyage.com";
const htmlEntities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => htmlEntities[character]);

function signature(id: string, email: string) {
  const secret = process.env.AUTH_SECRET || "yogovoyage-fallback-secret-key-32b";
  return createHmac("sha256", secret).update(JSON.stringify(["package-email-unsubscribe", id, email])).digest("base64url");
}

export async function unsubscribeAccount(token: string) {
  const [id, signed, extra] = token.split(".");
  if (!id || !signed || extra !== undefined || token.length > 160) return null;

  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, email: true } });
  if (!user) return null;
  const actual = Buffer.from(signed);
  const expected = Buffer.from(signature(user.id, user.email));
  return actual.length === expected.length && timingSafeEqual(actual, expected) ? user : null;
}

function imageUrl(value: string, fallback: string) {
  try {
    const url = new URL(value, site);
    return url.protocol === "https:" ? url.href : fallback;
  } catch {
    return fallback;
  }
}

function renderEmail(
  tour: Package,
  company: SiteCompany,
  recipient: { id: string; email: string; name: string },
) {
  const href = `${site}/packages/${encodeURIComponent(tour.slug)}`;
  const token = `${recipient.id}.${signature(recipient.id, recipient.email)}`;
  const unsubscribeUrl = `${site}/api/package-email/unsubscribe?token=${encodeURIComponent(token)}`;
  const price = formatPrice(tour.startingPrice);
  const overview = tour.overview.trim().replace(/\s+/g, " ");
  const intro = overview.length > 230 ? `${overview.slice(0, 227).trimEnd()}…` : overview;
  const brand = escapeHtml(company.name);
  const name = escapeHtml(tour.name);
  const destination = escapeHtml(tour.destinationName);
  const duration = escapeHtml(tour.duration);
  const logo = escapeHtml(imageUrl(company.logoMark, `${site}/icon.png`));
  const photo = escapeHtml(imageUrl(tour.image, `${site}/icon.png`));
  const greeting = recipient.name.trim().split(/\s+/)[0] || "traveller";

  return {
    email: recipient.email,
    subject: `New from ${company.name.replace(/[\r\n]+/g, " ")} • ${tour.name.replace(/[\r\n]+/g, " ")}`.slice(0, 170),
    unsubscribeUrl,
    text: [
      `Hi ${greeting},`, `Explore our new package: ${tour.name}`,
      `${tour.destinationName} · ${tour.duration} · From ${price} per person`,
      intro, `View itinerary: ${href}`,
      `Unsubscribe from package updates: ${unsubscribeUrl}`,
    ].join("\n\n"),
    html: `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name}</title></head>
<body style="margin:0;background:#edf2f8;color:#122443;font-family:Arial,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;">${destination} · ${duration} · From ${escapeHtml(price)} per person</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#edf2f8;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #dbe4f0;border-radius:18px;overflow:hidden;">
  <tr><td style="background:#102749;padding:18px 24px;color:#ffffff;font-size:18px;font-weight:bold;">
    <img src="${logo}" width="32" height="32" alt="" style="display:inline-block;vertical-align:middle;border-radius:50%;margin-right:10px;">${brand}
  </td></tr>
  <tr><td><img src="${photo}" width="600" alt="${destination}" style="display:block;width:100%;max-width:600px;max-height:295px;object-fit:cover;background:#1c3965;color:#ffffff;"></td></tr>
  <tr><td style="padding:24px 24px 28px;">
    <p style="margin:0 0 9px;color:#245789;font-weight:bold;letter-spacing:1px;font-size:12px;text-transform:uppercase;">New holiday package</p>
    <h1 style="margin:0;color:#102749;font-family:Georgia,serif;font-size:30px;line-height:1.18;">${name}</h1>
    <p style="margin:10px 0 18px;color:#48607c;font-size:15px;">${destination} &nbsp;·&nbsp; ${duration}</p>
    <p style="margin:0 0 8px;font-size:15px;line-height:1.6;">Hi ${escapeHtml(greeting)},</p>
    <p style="margin:0 0 18px;color:#344864;font-size:15px;line-height:1.6;">${escapeHtml(intro)}</p>
    <p style="margin:0 0 16px;font-size:15px;color:#344864;">From <strong style="font-size:21px;color:#102749;">${escapeHtml(price)}</strong> per person</p>
    <a href="${href}" style="display:inline-block;border-radius:12px;background:#f8d58f;color:#102749;padding:13px 18px;font-size:15px;font-weight:bold;text-decoration:none;">View itinerary &rarr;</a>
  </td></tr>
  <tr><td style="background:#f6f8fc;padding:16px 24px;color:#546680;font-size:12px;line-height:1.5;">
    ${brand} · You subscribed to new package emails. <a href="${escapeHtml(unsubscribeUrl)}" style="color:#245789;">Unsubscribe</a>
  </td></tr>
</table></td></tr></table></body></html>`,
  };
}

export async function queuePackageEmails(db: Prisma.TransactionClient, tour: Package, company: SiteCompany) {
  const firstPublication = await db.package.updateMany({
    where: { id: tour.id, published: true, firstPublishedAt: null },
    data: { firstPublishedAt: new Date(), updatedAt: tour.updatedAt },
  });
  if (!firstPublication.count) return 0;

  const recipients = await db.user.findMany({
    where: { active: true, packageEmailOptIn: true },
    select: { id: true, email: true, name: true },
  });
  if (!recipients.length) return 0;

  const result = await db.packageEmail.createMany({
    data: recipients.map((user) => ({ packageId: tour.id, userId: user.id, availableAt: new Date(), ...renderEmail(tour, company, user) })),
  });
  return result.count;
}
