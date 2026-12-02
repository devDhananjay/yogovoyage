import { company, whatsappLink } from "@/data/company";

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
function notifyEmail() {
  return (
    process.env.ENQUIRY_NOTIFY_EMAIL?.trim() ||
    company.email ||
    "info@yogovoyage.com"
  );
}

/**
 * Send via ContentVerse SMTP, but deliver TO info@yogovoyage.com.
 */
async function sendViaContentVerse(payload: NotifyPayload) {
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
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: fromName,
      email: fromEmail,
      subject: `[Yogo Voyage] ${payload.subject}`.slice(0, 200),
      message: [
        `Deliver to: ${notifyEmail()}`,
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

  return Boolean(data?.ok || data?.emailed);
}

async function sendViaResend(subject: string, message: string) {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return false;
  const from =
    process.env.RESEND_FROM?.trim() || "Yogo Voyage <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [notifyEmail()],
      subject,
      text: message,
    }),
  });
  return res.ok;
}

async function sendViaSmtp(subject: string, message: string) {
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
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM?.trim() || process.env.EMAIL_FROM?.trim() || user,
    to: notifyEmail(),
    subject,
    text: message,
  });
  return true;
}

async function sendViaWhatsAppCloud(message: string) {
  const token = process.env.WHATSAPP_TOKEN?.trim();
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const to = process.env.WHATSAPP_NOTIFY_TO?.trim() || company.whatsapp;
  if (!token || !phoneId || !to) return false;

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneId}/messages`,
    {
      method: "POST",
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

/**
 * Notify team: ContentVerse SMTP → info@yogovoyage.com (+ WhatsApp link).
 */
export async function notifyTeam(
  payload: NotifyPayload,
): Promise<NotifyResult> {
  const whatsappUrl = whatsappLink(payload.message);
  const mailtoUrl = `mailto:${notifyEmail()}?subject=${encodeURIComponent(
    payload.subject,
  )}&body=${encodeURIComponent(payload.message)}`;

  let emailSent = false;
  let whatsappApiSent = false;

  try {
    emailSent = await sendViaContentVerse(payload);
    if (!emailSent) {
      emailSent = await sendViaResend(payload.subject, payload.message);
    }
    if (!emailSent) {
      emailSent = await sendViaSmtp(payload.subject, payload.message);
    }
  } catch (err) {
    console.error("[notify] email failed", err);
  }

  try {
    whatsappApiSent = await sendViaWhatsAppCloud(payload.message);
  } catch (err) {
    console.error("[notify] whatsapp api failed", err);
  }

  return { whatsappUrl, emailSent, whatsappApiSent, mailtoUrl };
}
