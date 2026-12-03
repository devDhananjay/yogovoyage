import { buildWhatsappLink, type SiteCompany } from "@/lib/site-settings";
import { getSiteSettings } from "@/lib/site-settings.server";

const deliveryTimeout = 6000;

export type NotifyPayload = {
  subject: string;
  message: string;
  fromName?: string;
  fromEmail?: string;
};

export type NotifyResult = {
  whatsappUrl: string;
  emailSent: boolean;
  whatsappApiSent: boolean;
  mailtoUrl: string;
};

/** Final inbox for every Yogo form submission. */
function notifyEmail(company: SiteCompany) {
  return (
    process.env.ENQUIRY_NOTIFY_EMAIL?.trim() ||
    company.email ||
    "info@yogovoyage.com"
  );
}

/**
 * Send via ContentVerse SMTP, but deliver TO info@yogovoyage.com.
 */
async function sendViaContentVerse(payload: NotifyPayload, inbox: string) {
  const enabled = process.env.CONTENTVERSE_MAIL_BRIDGE !== "0";
  if (!enabled) return false;

  // ContentVerse contact API (SMTP) — Yogo subjects are delivered to info@yogovoyage.com
  const endpoint =
    process.env.CONTENTVERSE_MAIL_URL?.trim() ||
    "https://contentverse.co.in/api/contact";

  const fromName = (payload.fromName || "Yogo Voyage Guest").slice(0, 120);
  const fromEmail =
    payload.fromEmail?.trim() ||
    process.env.CONTENTVERSE_MAIL_FROM?.trim() ||
    "noreply@yogovoyage.com";

  const res = await fetch(endpoint, {
    method: "POST",
    signal: AbortSignal.timeout(deliveryTimeout),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: fromName,
      email: fromEmail,
      subject: `[Yogo Voyage] ${payload.subject}`.slice(0, 200),
      message: [
        `Deliver to: ${inbox}`,
        "",
        payload.message,
      ]
        .join("\n")
        .slice(0, 5000),
    }),
  });

  if (!res.ok) {
    console.error("[notify] contentverse contact HTTP", res.status);
    return false;
  }

  const data = (await res.json().catch(() => null)) as {
    ok?: boolean;
    emailed?: boolean;
  } | null;

  return data?.emailed ?? data?.ok ?? false;
}

async function sendViaResend(subject: string, message: string, inbox: string) {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return false;
  const from =
    process.env.RESEND_FROM?.trim() || "Yogo Voyage <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(deliveryTimeout),
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [inbox],
      subject,
      text: message,
    }),
  });
  return res.ok;
}

async function sendViaSmtp(subject: string, message: string, inbox: string) {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim() || process.env.SMTP_PASSWORD?.trim();
  if (!host || !user || !pass) return false;

  const nodemailer = await import("nodemailer");
  const port = Number(process.env.SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user, pass },
    connectionTimeout: deliveryTimeout,
    greetingTimeout: deliveryTimeout,
    socketTimeout: deliveryTimeout,
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM?.trim() || process.env.EMAIL_FROM?.trim() || user,
    to: inbox,
    subject,
    text: message,
  });
  return true;
}

async function sendViaWhatsAppCloud(message: string, fallbackNumber: string) {
  const token = process.env.WHATSAPP_TOKEN?.trim();
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const to = process.env.WHATSAPP_NOTIFY_TO?.trim() || fallbackNumber;
  if (!token || !phoneId || !to) return false;

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneId}/messages`,
    {
      method: "POST",
      signal: AbortSignal.timeout(deliveryTimeout),
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: to.replace(/\D/g, ""),
        type: "text",
        text: { body: message.slice(0, 4000) },
      }),
    },
  );
  return res.ok;
}

async function tryDelivery(channel: string, deliver: () => Promise<boolean>) {
  try {
    return await deliver();
  } catch (error) {
    console.error(`[notify] ${channel} failed`, error instanceof Error ? error.name : "unknown error");
    return false;
  }
}
export async function notifyTeam(
  payload: NotifyPayload,
  { sendWhatsApp = true }: { sendWhatsApp?: boolean } = {},
): Promise<NotifyResult> {
  const { company } = await getSiteSettings();
  const inbox = notifyEmail(company);
  const whatsappUrl = buildWhatsappLink(company.whatsapp, payload.message, company.name);
  const mailtoUrl = `mailto:${inbox}?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(payload.message)}`;

  const sendEmail = async () =>
    await tryDelivery("bridge", () => sendViaContentVerse(payload, inbox)) ||
    await tryDelivery("Resend", () => sendViaResend(payload.subject, payload.message, inbox)) ||
    await tryDelivery("SMTP", () => sendViaSmtp(payload.subject, payload.message, inbox));

  const [emailSent, whatsappApiSent] = await Promise.all([
    sendEmail(),
    sendWhatsApp && tryDelivery("WhatsApp", () => sendViaWhatsAppCloud(payload.message, company.whatsapp)),
  ]);
  return { whatsappUrl, emailSent, whatsappApiSent, mailtoUrl };
}
